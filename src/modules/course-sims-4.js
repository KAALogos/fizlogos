/* =====================================================================
   fizLOGOS — Moduł symulacji kursowych (Partia 4: 03, D3, E1, P4, MG01, FJ02)
   100% offline Canvas, estetyka Ciechanowski / Quanta, motywy:
   monografia / laboratorium / antracyt, obsługa klawiatury, dotyku
   oraz trybu Animacja | Statyczna.
   ===================================================================== */
(function () {
  "use strict";

  const R_GAS = 8.314462618;     // J/(mol·K)
  const K_COUL = 8.98755e9;      // N·m²/C²
  const MU_0 = 4 * Math.PI * 1e-7; // T·m/A

  function themeVar(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function courseTheme() {
    const p = simPalette();
    const isDark = document.documentElement.dataset.theme === "antracyt";
    return {
      isDark,
      p,
      surfaceBg: isDark ? themeVar("--surface", "#161B22") : p.surface,
      plateBg: isDark ? themeVar("--plate", "#1E2530") : p.plate,
      inkMain: isDark ? "#E6EDF3" : p.ink,
      inkMuted: isDark ? "#9AA4B2" : p.muted,
      inkSubtle: isDark ? "#6E7681" : p.subtle,
      blueCol: isDark ? "#58A6FF" : p.cke,
      blueSoft: isDark ? "rgba(88,166,255,0.16)" : p.ckeSoft,
      heatCol: isDark ? "#F07152" : p.heat,
      heatSoft: isDark ? "rgba(240,113,82,0.16)" : p.heatSoft,
      goldCol: isDark ? "#E0B354" : p.work,
      goldSoft: isDark ? "rgba(224,179,84,0.16)" : "rgba(154,103,31,0.14)",
      greenCol: isDark ? "#4CC38A" : p.own,
      greenSoft: isDark ? "rgba(76,195,138,0.16)" : p.ownSoft,
      lineSep: isDark ? "rgba(255,255,255,0.16)" : p.borderStrong,
      gridCol: isDark ? "rgba(255,255,255,0.07)" : "rgba(23,22,20,0.06)"
    };
  }

  function fmtHalfUp(val, dec = 2) {
    const factor = Math.pow(10, dec);
    const rounded = Math.round((Math.abs(val) + 1e-9) * factor) / factor;
    if (rounded === 0) return fmtPl(0, dec);
    const signed = val < 0 ? -rounded : rounded;
    return fmtPl(signed, dec);
  }

  function fmtMinus(val, dec = 2) {
    const factor = Math.pow(10, dec);
    const rounded = Math.round((Math.abs(val) + 1e-9) * factor) / factor;
    if (rounded === 0) return fmtPl(0, dec);
    return (val < 0 ? "−" : "") + fmtPl(rounded, dec);
  }

  function fmtSigned(val, dec = 2) {
    const factor = Math.pow(10, dec);
    const rounded = Math.round((Math.abs(val) + 1e-9) * factor) / factor;
    if (rounded === 0) return fmtPl(0, dec);
    return (val < 0 ? "−" : "+") + fmtPl(rounded, dec);
  }

  function fmtTempC(tk) {
    const tc = tk - 273.15;
    const rounded = Math.round(tc);
    if (rounded === 0) return "0 °C";
    return `${rounded < 0 ? "−" : "+"}${Math.abs(rounded)} °C`;
  }

  function drawHaloText(ctx, text, x, y, fill, bg, font, align = "center", baseline = "alphabetic") {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.lineJoin = "round";
    ctx.lineWidth = 4;
    ctx.strokeStyle = bg;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawHaloSubText(ctx, base, sub, x, y, fill, bg, baseFont, subFont, align = "center", baseline = "middle") {
    ctx.save();
    ctx.font = baseFont;
    const wBase = ctx.measureText(base).width;
    ctx.font = subFont;
    const wSub = ctx.measureText(sub).width;
    const totalW = wBase + wSub;
    let startX = x;
    if (align === "center") startX = x - totalW / 2;
    else if (align === "right") startX = x - totalW;

    ctx.textAlign = "left";
    ctx.textBaseline = baseline;
    ctx.lineJoin = "round";
    ctx.lineWidth = 4;
    ctx.strokeStyle = bg;

    ctx.font = baseFont;
    ctx.strokeText(base, startX, y);
    ctx.font = subFont;
    ctx.strokeText(sub, startX + wBase, y + 3.2);

    ctx.fillStyle = fill;
    ctx.font = baseFont;
    ctx.fillText(base, startX, y);
    ctx.font = subFont;
    ctx.fillText(sub, startX + wBase, y + 3.2);
    ctx.restore();
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function bindModeControls(root, state, onChange, onReset) {
    const viewBtns = [...root.querySelectorAll("[data-view]")];
    const playBtn = root.querySelector('[data-action="play"]');
    const resetBtn = root.querySelector("[data-reset]");

    function syncPlayUI() {
      viewBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === state.viewMode)));
      if (playBtn) {
        const isAnim = state.viewMode === "anim";
        playBtn.disabled = !isAnim;
        playBtn.setAttribute("aria-pressed", String(isAnim && !state.playing));
        playBtn.textContent = state.playing ? "Pauza" : "Wznów";
      }
    }

    viewBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.viewMode = btn.dataset.view;
        state.playing = state.viewMode === "anim";
        syncPlayUI();
        onChange("view");
      });
    });

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (state.viewMode !== "anim") return;
        state.playing = !state.playing;
        syncPlayUI();
        onChange("play");
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        onReset();
        syncPlayUI();
        onChange("reset");
      });
    }

    syncPlayUI();
    return { syncPlayUI };
  }

  function toSup(n) {
    const map = { "-": "⁻", "−": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
    return String(n).replace(/[-−0-9]/g, (c) => map[c] || c);
  }

  function toSub(n) {
    const map = { "-": "₋", "−": "₋", "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
    return String(n).replace(/[-−0-9]/g, (c) => map[c] || c);
  }

  /* ===================================================================
     1. 03 — Przemiany gazu doskonałego (p(V) / p(T) / V(T))
     =================================================================== */
  function mountGasLawsSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja 03 · Gaz doskonały i równanie Clapeyrona</p>
            <h3 class="sim-title">Przemiany gazu doskonałego: <i>p</i>(<i>V</i>), <i>V</i>(<i>T</i>) i <i>p</i>(<i>T</i>)</h3>
          </div>
          <div class="sim-head-actions">
            <div class="sim-mode-switch" role="group" aria-label="Tryb wizualizacji">
              <button type="button" data-view="anim" aria-pressed="true">Animacja</button>
              <button type="button" data-view="static" aria-pressed="false">Statyczna</button>
            </div>
            <button type="button" class="quiet sim-play" data-action="play">Pauza</button>
            <button type="button" class="quiet sim-play" data-reset>Od początku</button>
          </div>
        </div>
        <div class="sim-presets" role="group" aria-label="Rodzaj przemiany" style="margin-bottom:8px;">
          <button type="button" class="sim-preset" data-proc="isotherm" aria-pressed="true">Izotermiczna (T = const)</button>
          <button type="button" class="sim-preset" data-proc="isobar" aria-pressed="false">Izobaryczna (p = const)</button>
          <button type="button" class="sim-preset" data-proc="isochore" aria-pressed="false">Izochoryczna (V = const)</button>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Cylinder z ruchomym tłokiem, cząsteczkami gazu, manometrem i termometrem oraz zsynchronizowany wykres przemiany gazu doskonałego"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Objętość <i>V</i> <b class="mono" data-value="V" aria-hidden="true"></b></span>
            <input type="range" min="10" max="50" step="0.5" value="20" data-param="V">
          </label>
          <label class="sim-range-wrap">
            <span>Temperatura <i>T</i> <b class="mono" data-value="T" aria-hidden="true"></b></span>
            <input type="range" min="200" max="600" step="10" value="300" data-param="T">
          </label>
          <label class="sim-range-wrap">
            <span>Liczba moli <i>n</i> <b class="mono" data-value="n" aria-hidden="true"></b></span>
            <input type="range" min="0.5" max="2.0" step="0.1" value="1.0" data-param="n">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Przypadki kontrolne">
          <button type="button" class="sim-preset" data-preset="iso1">Izoterma V = 20 dm³</button>
          <button type="button" class="sim-preset" data-preset="iso2">Izoterma 2× V (40 dm³)</button>
          <button type="button" class="sim-preset" data-preset="isoc1">Izochora T = 300 K</button>
          <button type="button" class="sim-preset" data-preset="isoc2">Izochora 2× T (600 K)</button>
          <button type="button" class="sim-preset" data-preset="isob1">Izobara p = 100 kPa</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Ciśnienie <i>p</i></span><strong class="mono" data-result="p"></strong></div>
          <div><span>Objętość <i>V</i></span><strong class="mono" data-result="V"></strong></div>
          <div><span>Temperatura <i>T</i></span><strong class="mono" data-result="T"></strong></div>
          <div><span><i>pV</i> / (<i>nT</i>)</span><strong class="mono" data-result="R"></strong></div>
          <div><span><i>pV</i> / (<i>nRT</i>)</span><strong class="mono" data-result="ratio"></strong></div>
        </div>
        <p class="sim-hint">Równanie gazu doskonałego: <i>pV</i> = <i>nRT</i> (<i>R</i> = 8,314 J/(mol·K)). Prędkość średnia cząsteczek rośnie jak √<i>T</i>. Użyj strzałek klawiatury na wykresie, aby zmieniać aktywny parametr.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const vInput = root.querySelector('[data-param="V"]');
    const tInput = root.querySelector('[data-param="T"]');
    const nInput = root.querySelector('[data-param="n"]');
    const vOut = root.querySelector('[data-value="V"]');
    const tOut = root.querySelector('[data-value="T"]');
    const nOut = root.querySelector('[data-value="n"]');
    const procBtns = [...root.querySelectorAll("[data-proc]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outP = root.querySelector('[data-result="p"]');
    const outV = root.querySelector('[data-result="V"]');
    const outT = root.querySelector('[data-result="T"]');
    const outR = root.querySelector('[data-result="R"]');
    const outRatio = root.querySelector('[data-result="ratio"]');

    const state = {
      viewMode: "anim",
      playing: true,
      proc: "isotherm",
      V: 20.0,       // dm³
      T: 300,        // K
      n: 1.0,        // mol
      pRef: 100.0,   // kPa (dla trybu izobarycznego)
      preset: "iso1"
    };

    // Deterministyczna pula cząsteczek gazu w jednostkowym pudełku [0,1]×[0,1]
    const MAX_PARTS = 42;
    const particles = Array.from({ length: MAX_PARTS }, (_, i) => {
      const ang = ((i * 137.508) % 360) * Math.PI / 180;
      const spd = 0.72 + ((i * 29) % 100) / 160;
      return {
        x: 0.1 + ((i * 0.6180339) % 0.8),
        y: 0.1 + (((i + 3) * 0.381966) % 0.8),
        ux: Math.cos(ang) * spd,
        uy: Math.sin(ang) * spd
      };
    });

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      let p, V, T, n;
      n = state.n;
      T = state.T;
      if (state.proc === "isobar") {
        p = state.pRef;
        V = (n * R_GAS * T) / p; // kPa·dm³ = J
      } else {
        V = state.V;
        p = (n * R_GAS * T) / V;
      }
      const rEff = (p * V) / (n * T);
      const ratio = rEff / R_GAS;
      return { p, V, T, n, rEff, ratio };
    }

    function syncUI(ph) {
      vInput.value = String(Math.max(10, Math.min(50, ph.V)).toFixed(1));
      tInput.value = String(Math.round(ph.T));
      nInput.value = String(ph.n.toFixed(1));
      vInput.disabled = state.proc === "isobar";
      vOut.textContent = `${fmtHalfUp(ph.V, 1)} dm³${state.proc === "isobar" ? " (z T)" : ""}`;
      tOut.textContent = `${Math.round(ph.T)} K (${fmtTempC(ph.T)})`;
      nOut.textContent = `${fmtHalfUp(ph.n, 1)} mol`;

      outP.textContent = `${fmtHalfUp(ph.p, 1)} kPa`;
      outV.textContent = `${fmtHalfUp(ph.V, 1)} dm³`;
      outT.textContent = `${Math.round(ph.T)} K (${fmtTempC(ph.T)})`;
      outR.textContent = `${fmtHalfUp(ph.rEff, 2)} J/(mol·K)`;
      outRatio.textContent = fmtHalfUp(ph.ratio, 2);

      procBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.proc === state.proc)));
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === state.preset)));
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 600) < 540;
      const cssH = compact ? 470 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      // Układ lewej (cylinder + przyrządy) i prawej (wykres) strefy
      const cylBox = compact
        ? { x: 12, y: 12, w: w - 24, h: 215 }
        : { x: 12, y: 12, w: Math.round(w * 0.44), h: h - 24 };
      const plotBox = compact
        ? { x: 12, y: 242, w: w - 24, h: h - 254 }
        : { x: cylBox.x + cylBox.w + 16, y: 12, w: w - cylBox.w - 40, h: h - 24 };

      // ── 1. CYLINDER Z TŁOKIEM, CZĄSTECZKAMI, MANOMETREM I TERMOMETREM ──
      const tNorm = Math.max(0, Math.min(1, (ph.T - 200) / 400));
      const gasColor = th.isDark
        ? `rgba(${Math.round(88 + tNorm * 152)},${Math.round(166 - tNorm * 53)},${Math.round(255 - tNorm * 173)},0.22)`
        : `rgba(${Math.round(27 + tNorm * 157)},${Math.round(77 - tNorm * 18)},${Math.round(110 - tNorm * 74)},0.16)`;
      const partColor = tNorm > 0.55 ? th.heatCol : (tNorm < 0.25 ? th.blueCol : th.goldCol);

      const cw = Math.min(148, cylBox.w * 0.48);
      const cylX = cylBox.x + (cylBox.w - cw) * 0.42;
      const cylTop = cylBox.y + 34;
      const cylBot = cylBox.y + cylBox.h - 24;
      const cylH = cylBot - cylTop;
      const vFrac = Math.max(0.14, Math.min(0.95, ph.V / 55));
      const gasH = Math.max(26, cylH * vFrac);
      const pistonBot = cylBot - gasH;
      const pistonH = 11;

      // Podstawa grzewcza / chłodząca (kolor zależny od T)
      ctx.save();
      ctx.fillStyle = tNorm > 0.5 ? th.heatSoft : th.blueSoft;
      ctx.fillRect(cylX + 2, cylBot, cw - 4, 8);
      ctx.strokeStyle = tNorm > 0.5 ? th.heatCol : th.blueCol;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(cylX + 2, cylBot, cw - 4, 8);

      // Wnętrze gazu
      ctx.fillStyle = gasColor;
      ctx.fillRect(cylX + 2, pistonBot, cw - 4, gasH);

      // Cząsteczki
      const count = Math.max(10, Math.min(MAX_PARTS, Math.round(ph.n * 21)));
      for (let i = 0; i < count; i++) {
        const pt = particles[i];
        const px = cylX + 7 + pt.x * (cw - 14);
        const py = pistonBot + 6 + pt.y * Math.max(12, gasH - 12);
        ctx.beginPath();
        ctx.arc(px, py, 3.0, 0, Math.PI * 2);
        ctx.fillStyle = partColor;
        ctx.fill();
      }

      // Ścianki cylindra
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cylX, cylTop - 6);
      ctx.lineTo(cylX, cylBot);
      ctx.lineTo(cylX + cw, cylBot);
      ctx.lineTo(cylX + cw, cylTop - 6);
      ctx.stroke();

      // Tłok + tłoczysko
      ctx.fillStyle = th.plateBg;
      ctx.fillRect(cylX + 2, pistonBot - pistonH, cw - 4, pistonH);
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.8;
      ctx.strokeRect(cylX + 2, pistonBot - pistonH, cw - 4, pistonH);
      // Kreskowanie tłoka
      ctx.strokeStyle = th.inkMuted;
      ctx.lineWidth = 1;
      for (let hx = cylX + 10; hx < cylX + cw - 4; hx += 10) {
        ctx.beginPath();
        ctx.moveTo(hx, pistonBot - pistonH + 1);
        ctx.lineTo(hx - 6, pistonBot - 1);
        ctx.stroke();
      }
      // Trzpień tłoka
      const rodX = cylX + cw / 2;
      ctx.fillStyle = th.inkMuted;
      ctx.fillRect(rodX - 4, cylTop - 22, 8, Math.max(6, pistonBot - pistonH - (cylTop - 22)));

      // Etykieta objętości wewnątrz/obok cylindra
      drawHaloText(
        ctx,
        `V = ${fmtHalfUp(ph.V, 1)} dm³`,
        cylX + cw / 2,
        cylBot + 20,
        th.inkMain,
        th.surfaceBg,
        "11px monospace",
        "center"
      );

      // Termometr po lewej stronie cylindra
      const termX = cylX - 24;
      const termTop = cylTop + 8;
      const termBot = cylBot - 18;
      const termH = termBot - termTop;
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.4;
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, termX - 4, termTop, 8, termH, 4);
      ctx.fill();
      ctx.stroke();
      const mercH = Math.max(6, (termH - 4) * tNorm);
      ctx.fillStyle = th.heatCol;
      drawRoundedRect(ctx, termX - 2.2, termBot - mercH - 1, 4.4, mercH, 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(termX, termBot + 5, 7, 0, Math.PI * 2);
      ctx.fillStyle = th.heatCol;
      ctx.fill();
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${Math.round(ph.T)} K`, termX, termTop - 6);

      // Analogowy manometr po prawej stronie cylindra
      const gaugeR = compact ? 24 : 26;
      const gaugeX = Math.min(cylBox.x + cylBox.w - gaugeR - 8, cylX + cw + gaugeR + 18);
      const gaugeY = cylBot - cylH * 0.45;
      // Rurka łącząca
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cylX + cw, cylBot - 22);
      ctx.lineTo(gaugeX, cylBot - 22);
      ctx.lineTo(gaugeX, gaugeY + gaugeR);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(gaugeX, gaugeY, gaugeR, 0, Math.PI * 2);
      ctx.fillStyle = th.plateBg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = th.inkMain;
      ctx.stroke();

      // Skala łukowa manometru 0–600 kPa
      const startAng = Math.PI * 0.75;
      const endAng = Math.PI * 2.25;
      ctx.strokeStyle = th.inkSubtle;
      ctx.lineWidth = 1.2;
      for (let i = 0; i <= 6; i++) {
        const a = startAng + (i / 6) * (endAng - startAng);
        ctx.beginPath();
        ctx.moveTo(gaugeX + Math.cos(a) * (gaugeR - 6), gaugeY + Math.sin(a) * (gaugeR - 6));
        ctx.lineTo(gaugeX + Math.cos(a) * (gaugeR - 2), gaugeY + Math.sin(a) * (gaugeR - 2));
        ctx.stroke();
      }
      const pMaxGauge = 600;
      const pNorm = Math.max(0, Math.min(1, ph.p / pMaxGauge));
      const needleAng = startAng + pNorm * (endAng - startAng);
      ctx.strokeStyle = th.heatCol;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(gaugeX, gaugeY);
      ctx.lineTo(gaugeX + Math.cos(needleAng) * (gaugeR - 6), gaugeY + Math.sin(needleAng) * (gaugeR - 6));
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(gaugeX, gaugeY, 3, 0, Math.PI * 2);
      ctx.fillStyle = th.inkMain;
      ctx.fill();

      ctx.fillStyle = th.inkMuted;
      ctx.font = "bold 9.5px monospace";
      ctx.textAlign = "center";
      ctx.fillText("kPa", gaugeX, gaugeY + 13);
      drawHaloText(
        ctx,
        `${fmtHalfUp(ph.p, 0)} kPa`,
        gaugeX,
        gaugeY - gaugeR - 7,
        th.heatCol,
        th.surfaceBg,
        "bold 10.5px monospace",
        "center"
      );

      // Etykieta nagłówka cylindra
      ctx.fillStyle = th.inkMuted;
      ctx.font = "600 10.5px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`n = ${fmtHalfUp(ph.n, 1)} mol`, cylBox.x + 2, cylBox.y + 11);
      ctx.restore();

      // ── 2. ZSYNCHRONIZOWANY WYKRES p(V) / V(T) / p(T) ──
      const padL = 52;
      const padR = 20;
      const padT = 26;
      const padB = 48;
      const gx = plotBox.x + padL;
      const gy = plotBox.y + padT;
      const gw = Math.max(120, plotBox.w - padL - padR);
      const gh = Math.max(110, plotBox.h - padT - padB);

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, gx, gy, gw, gh, 4);
      ctx.fill();

      // Siatka
      ctx.strokeStyle = th.gridCol;
      ctx.lineWidth = 1;
      for (let i = 0; i <= 5; i++) {
        const px = gx + (gw * i) / 5;
        ctx.beginPath(); ctx.moveTo(px, gy); ctx.lineTo(px, gy + gh); ctx.stroke();
      }
      for (let j = 0; j <= 5; j++) {
        const py = gy + (gh * j) / 5;
        ctx.beginPath(); ctx.moveTo(gx, py); ctx.lineTo(gx + gw, py); ctx.stroke();
      }

      if (state.proc === "isotherm") {
        // Wykres p(V)
        const vMax = 55;
        const pMax = Math.max(400, Math.ceil((ph.n * R_GAS * ph.T) / 10 / 100) * 100, Math.ceil(ph.p / 100) * 100);
        const X = (vv) => gx + (vv / vMax) * gw;
        const Y = (pp) => gy + gh - (Math.min(pMax, pp) / pMax) * gh;

        // Izotermy referencyjne (T = 200 K, 400 K, 600 K)
        [200, 400, 600].forEach((tr) => {
          ctx.strokeStyle = th.lineSep;
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          let started = false;
          for (let k = 0; k <= 60; k++) {
            const vv = 5 + (vMax - 5) * (k / 60);
            const pp = (ph.n * R_GAS * tr) / vv;
            if (pp <= pMax) {
              if (!started) { ctx.moveTo(X(vv), Y(pp)); started = true; }
              else ctx.lineTo(X(vv), Y(pp));
            }
          }
          ctx.stroke();
          ctx.setLineDash([]);
        });

        // Aktywna izoterma
        ctx.strokeStyle = th.blueCol;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        let started = false;
        for (let k = 0; k <= 80; k++) {
          const vv = 5 + (vMax - 5) * (k / 80);
          const pp = (ph.n * R_GAS * ph.T) / vv;
          if (pp <= pMax) {
            if (!started) { ctx.moveTo(X(vv), Y(pp)); started = true; }
            else ctx.lineTo(X(vv), Y(pp));
          }
        }
        ctx.stroke();

        // Punkt roboczy i rzutowania
        const mx = X(ph.V), my = Y(ph.p);
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = th.heatCol;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(mx, my); ctx.lineTo(mx, gy + gh);
        ctx.moveTo(gx, my); ctx.lineTo(mx, my);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath(); ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = th.surfaceBg; ctx.fill();
        ctx.lineWidth = 2.6; ctx.strokeStyle = th.heatCol; ctx.stroke();

        // Osie i opisy
        ctx.fillStyle = th.inkMuted; ctx.font = "10.5px monospace";
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        for (let j = 0; j <= 4; j++) {
          const pv = (pMax * j) / 4;
          ctx.fillText(String(Math.round(pv)), gx - 6, Y(pv));
        }
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        [0, 10, 20, 30, 40, 50].forEach((vv) => ctx.fillText(String(vv), X(vv), gy + gh + 6));
        drawHaloText(ctx, "p [kPa]", gx + 4, gy - 11, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "left");
        drawHaloText(ctx, "V [dm³]", gx + gw / 2, gy + gh + 21, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "center", "top");
        drawHaloText(ctx, `Izoterma T = ${Math.round(ph.T)} K (pV = const)`, gx + gw, gy - 11, th.blueCol, th.surfaceBg, "600 11px sans-serif", "right");
      } else if (state.proc === "isobar") {
        // Wykres V(T)
        const tMax = 650;
        const vMax = Math.max(60, Math.ceil(((ph.n * R_GAS * 600) / ph.p) / 20) * 20);
        const X = (tt) => gx + (tt / tMax) * gw;
        const Y = (vv) => gy + gh - (Math.min(vMax, vv) / vMax) * gh;

        // Przerywana ekstrapolacja do 0 K
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = th.blueCol;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(X(0), Y(0));
        ctx.lineTo(X(200), Y((ph.n * R_GAS * 200) / ph.p));
        ctx.stroke();
        ctx.setLineDash([]);

        // Aktywny odcinek 200–600 K
        ctx.strokeStyle = th.greenCol;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(X(200), Y((ph.n * R_GAS * 200) / ph.p));
        ctx.lineTo(X(600), Y((ph.n * R_GAS * 600) / ph.p));
        ctx.stroke();

        const mx = X(ph.T), my = Y(ph.V);
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = th.heatCol;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(mx, my); ctx.lineTo(mx, gy + gh);
        ctx.moveTo(gx, my); ctx.lineTo(mx, my);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath(); ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = th.surfaceBg; ctx.fill();
        ctx.lineWidth = 2.6; ctx.strokeStyle = th.heatCol; ctx.stroke();

        ctx.fillStyle = th.inkMuted; ctx.font = "10.5px monospace";
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        for (let j = 0; j <= 4; j++) {
          const vv = (vMax * j) / 4;
          ctx.fillText(String(Math.round(vv)), gx - 6, Y(vv));
        }
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        [0, 200, 400, 600].forEach((tt) => ctx.fillText(String(tt), X(tt), gy + gh + 6));
        drawHaloText(ctx, "V [dm³]", gx + 4, gy - 11, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "left");
        drawHaloText(ctx, "T [K]", gx + gw / 2, gy + gh + 21, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "center", "top");
        drawHaloText(ctx, `Izobara p = ${fmtHalfUp(ph.p, 0)} kPa (V/T = const)`, gx + gw, gy - 11, th.greenCol, th.surfaceBg, "600 11px sans-serif", "right");
      } else {
        // Izochora: wykres p(T)
        const tMax = 650;
        const pMax = Math.max(300, Math.ceil(((ph.n * R_GAS * 600) / ph.V) / 100) * 100);
        const X = (tt) => gx + (tt / tMax) * gw;
        const Y = (pp) => gy + gh - (Math.min(pMax, pp) / pMax) * gh;

        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = th.heatCol;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(X(0), Y(0));
        ctx.lineTo(X(200), Y((ph.n * R_GAS * 200) / ph.V));
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = th.heatCol;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(X(200), Y((ph.n * R_GAS * 200) / ph.V));
        ctx.lineTo(X(600), Y((ph.n * R_GAS * 600) / ph.V));
        ctx.stroke();

        const mx = X(ph.T), my = Y(ph.p);
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = th.blueCol;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(mx, my); ctx.lineTo(mx, gy + gh);
        ctx.moveTo(gx, my); ctx.lineTo(mx, my);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath(); ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = th.surfaceBg; ctx.fill();
        ctx.lineWidth = 2.6; ctx.strokeStyle = th.heatCol; ctx.stroke();

        ctx.fillStyle = th.inkMuted; ctx.font = "10.5px monospace";
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        for (let j = 0; j <= 4; j++) {
          const pv = (pMax * j) / 4;
          ctx.fillText(String(Math.round(pv)), gx - 6, Y(pv));
        }
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        [0, 200, 400, 600].forEach((tt) => ctx.fillText(String(tt), X(tt), gy + gh + 6));
        drawHaloText(ctx, "p [kPa]", gx + 4, gy - 11, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "left");
        drawHaloText(ctx, "T [K]", gx + gw / 2, gy + gh + 21, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "center", "top");
        drawHaloText(ctx, `Izochora V = ${fmtHalfUp(ph.V, 1)} dm³ (p/T = const)`, gx + gw, gy - 11, th.heatCol, th.surfaceBg, "600 11px sans-serif", "right");
      }

      // Ramka osi
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (state.viewMode === "anim" && state.playing) {
        const spdMul = Math.sqrt(state.T / 300) * 0.58;
        particles.forEach((pt) => {
          pt.x += pt.ux * dt * spdMul;
          pt.y += pt.uy * dt * spdMul * 1.15;
          if (pt.x < 0) { pt.x = -pt.x; pt.ux = Math.abs(pt.ux); }
          if (pt.x > 1) { pt.x = 2 - pt.x; pt.ux = -Math.abs(pt.ux); }
          if (pt.y < 0) { pt.y = -pt.y; pt.uy = Math.abs(pt.uy); }
          if (pt.y > 1) { pt.y = 2 - pt.y; pt.uy = -Math.abs(pt.uy); }
        });
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    procBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.proc = btn.dataset.proc;
        if (state.proc === "isobar") state.pRef = 100.0;
        state.preset = "";
        draw();
      });
    });

    const PRESETS = {
      iso1: { proc: "isotherm", V: 20, T: 300, n: 1.0 },
      iso2: { proc: "isotherm", V: 40, T: 300, n: 1.0 },
      isoc1: { proc: "isochore", V: 20, T: 300, n: 1.0 },
      isoc2: { proc: "isochore", V: 20, T: 600, n: 1.0 },
      isob1: { proc: "isobar", pRef: 100, T: 300, n: 1.0 }
    };

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const pr = PRESETS[btn.dataset.preset];
        if (!pr) return;
        state.proc = pr.proc;
        state.preset = btn.dataset.preset;
        if (pr.V !== undefined) state.V = pr.V;
        if (pr.T !== undefined) state.T = pr.T;
        if (pr.n !== undefined) state.n = pr.n;
        if (pr.pRef !== undefined) state.pRef = pr.pRef;
        draw();
      });
    });

    vInput.addEventListener("input", () => { state.V = Number(vInput.value); state.preset = ""; draw(); });
    tInput.addEventListener("input", () => { state.T = Number(tInput.value); state.preset = ""; draw(); });
    nInput.addEventListener("input", () => { state.n = Number(nInput.value); state.preset = ""; draw(); });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        if (state.proc === "isotherm") state.V = Math.max(10, Math.min(50, state.V + dir * 2));
        else state.T = Math.max(200, Math.min(600, state.T + dir * 20));
        state.preset = "";
        draw();
      }
    });

    bindModeControls(
      root,
      state,
      () => draw(),
      () => {
        state.viewMode = "anim";
        state.playing = true;
        state.proc = "isotherm";
        state.V = 20.0;
        state.T = 300;
        state.n = 1.0;
        state.pRef = 100.0;
        state.preset = "iso1";
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);

    return {
      stop: () => {
        stopped = true;
        cancelAnimationFrame(rafId);
        observer.disconnect();
      },
      redraw: draw
    };
  }

  /* ===================================================================
     2. D3 — Energia w ruchu harmonicznym (E_k, E_p, E_c)
     =================================================================== */
  function mountOscillatorEnergySim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja D3 · Drgania harmoniczne i zasada zachowania energii</p>
            <h3 class="sim-title">Przemiany energii w oscylatorze sprężynowym (<i>E</i><sub>k</sub>, <i>E</i><sub>p</sub>, <i>E</i><sub>c</sub>)</h3>
          </div>
          <div class="sim-head-actions">
            <div class="sim-mode-switch" role="group" aria-label="Tryb wizualizacji">
              <button type="button" data-view="anim" aria-pressed="true">Animacja</button>
              <button type="button" data-view="static" aria-pressed="false">Statyczna</button>
            </div>
            <button type="button" class="quiet sim-play" data-action="play">Pauza</button>
            <button type="button" class="quiet sim-play" data-reset>Od początku</button>
          </div>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Poziomy oscylator sprężynowy z wektorami prędkości i siły sprężystości, parabola energii potencjalnej oraz słupki energii kinetycznej, potencjalnej i całkowitej"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Amplituda <i>A</i> <b class="mono" data-value="A" aria-hidden="true"></b></span>
            <input type="range" min="2" max="12" step="0.5" value="10" data-param="A">
          </label>
          <label class="sim-range-wrap">
            <span>Sztywność <i>k</i> <b class="mono" data-value="k" aria-hidden="true"></b></span>
            <input type="range" min="10" max="100" step="5" value="20" data-param="k">
          </label>
          <label class="sim-range-wrap">
            <span>Masa <i>m</i> <b class="mono" data-value="m" aria-hidden="true"></b></span>
            <input type="range" min="0.2" max="2.0" step="0.1" value="0.5" data-param="m">
          </label>
          <label class="sim-range-wrap">
            <span>Faza <i>φ</i> <b class="mono" data-value="phi" aria-hidden="true"></b></span>
            <input type="range" min="0" max="360" step="1" value="60" data-param="phi">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Położenia charakterystyczne">
          <button type="button" class="sim-preset" data-preset="eq">x = 0 (równowaga)</button>
          <button type="button" class="sim-preset" data-preset="half" aria-pressed="true">x = A/2 (25% / 75%)</button>
          <button type="button" class="sim-preset" data-preset="max">x = A (wychylenie maks.)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Położenie <i>x</i></span><strong class="mono" data-result="x"></strong></div>
          <div><span><i>E</i><sub>k</sub> (udział)</span><strong class="mono" data-result="ek"></strong></div>
          <div><span><i>E</i><sub>p</sub> (udział)</span><strong class="mono" data-result="ep"></strong></div>
          <div><span><i>E</i><sub>c</sub> = <i>E</i><sub>k</sub> + <i>E</i><sub>p</sub></span><strong class="mono" data-result="ec"></strong></div>
          <div><span>Okres <i>T</i></span><strong class="mono" data-result="period"></strong></div>
        </div>
        <p class="sim-hint">W oscylatorze harmonicznym bez tłumienia <i>E</i><sub>c</sub> = ½<i>kA</i>² = const. W <i>x</i> = ±<i>A</i> cała energia jest potencjalna, w <i>x</i> = 0 — kinetyczna, a w <i>x</i> = <i>A</i>/2 mamy <i>E</i><sub>p</sub>/<i>E</i><sub>c</sub> = 0,25 i <i>E</i><sub>k</sub>/<i>E</i><sub>c</sub> = 0,75.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const aInput = root.querySelector('[data-param="A"]');
    const kInput = root.querySelector('[data-param="k"]');
    const mInput = root.querySelector('[data-param="m"]');
    const phiInput = root.querySelector('[data-param="phi"]');
    const aOut = root.querySelector('[data-value="A"]');
    const kOut = root.querySelector('[data-value="k"]');
    const mOut = root.querySelector('[data-value="m"]');
    const phiOut = root.querySelector('[data-value="phi"]');
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outX = root.querySelector('[data-result="x"]');
    const outEk = root.querySelector('[data-result="ek"]');
    const outEp = root.querySelector('[data-result="ep"]');
    const outEc = root.querySelector('[data-result="ec"]');
    const outPeriod = root.querySelector('[data-result="period"]');

    const state = {
      viewMode: "anim",
      playing: true,
      phiDeg: 60.0
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function exactTrig(deg) {
      const d = ((deg % 360) + 360) % 360;
      const rad = (d * Math.PI) / 180;
      let c = Math.cos(rad);
      let s = Math.sin(rad);
      if (Math.abs(d - 90) < 1e-6 || Math.abs(d - 270) < 1e-6) c = 0;
      if (Math.abs(d) < 1e-6 || Math.abs(d - 180) < 1e-6 || Math.abs(d - 360) < 1e-6) s = 0;
      if (Math.abs(d - 60) < 1e-6 || Math.abs(d - 300) < 1e-6) c = 0.5;
      if (Math.abs(d - 120) < 1e-6 || Math.abs(d - 240) < 1e-6) c = -0.5;
      return { c, s };
    }

    function computePhysics() {
      const A_cm = Number(aInput.value);
      const A = A_cm / 100;
      const k = Number(kInput.value);
      const m = Number(mInput.value);
      const omega = Math.sqrt(k / m);
      const T = (2 * Math.PI) / omega;
      const { c, s } = exactTrig(state.phiDeg);
      const x = A * c;
      const v = -A * omega * s;
      const Fs = -k * x;
      const Ec = 0.5 * k * A * A;
      const Ep = 0.5 * k * x * x;
      const Ek = Math.max(0, Ec - Ep);
      const rEp = Ec > 0 ? Ep / Ec : 0;
      const rEk = Ec > 0 ? Ek / Ec : 0;
      return { A_cm, A, k, m, omega, T, x, v, Fs, Ec, Ep, Ek, rEp, rEk };
    }

    function syncUI(ph) {
      aOut.textContent = `${fmtHalfUp(ph.A_cm, 1)} cm`;
      kOut.textContent = `${ph.k} N/m`;
      mOut.textContent = `${fmtHalfUp(ph.m, 1)} kg`;
      phiOut.textContent = `${Math.round(state.phiDeg % 360)}°`;
      phiInput.value = String(Math.round(state.phiDeg % 360));

      outX.textContent = `${fmtMinus(ph.x * 100, 1)} cm`;
      outEk.textContent = `${fmtHalfUp(ph.Ek * 1000, 1)} mJ (${fmtHalfUp(ph.rEk, 2)})`;
      outEp.textContent = `${fmtHalfUp(ph.Ep * 1000, 1)} mJ (${fmtHalfUp(ph.rEp, 2)})`;
      outEc.textContent = `${fmtHalfUp(ph.Ec * 1000, 1)} mJ`;
      outPeriod.textContent = `${fmtHalfUp(ph.T, 2)} s`;

      const deg = Math.round(state.phiDeg % 360);
      presetBtns.forEach((b) => {
        const match =
          (b.dataset.preset === "eq" && (deg === 90 || deg === 270)) ||
          (b.dataset.preset === "half" && (deg === 60 || deg === 300)) ||
          (b.dataset.preset === "max" && (deg === 0 || deg === 360));
        b.setAttribute("aria-pressed", String(match));
      });
    }

    function drawSpring(ctx, x1, x2, y, coils, amp, color) {
      const len = x2 - x1;
      const lead = Math.min(16, len * 0.12);
      const inner = len - 2 * lead;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x1 + lead, y);
      const segs = coils * 2;
      for (let i = 1; i < segs; i++) {
        const px = x1 + lead + (inner * i) / segs;
        const py = y + (i % 2 === 1 ? -amp : amp);
        ctx.lineTo(px, py);
      }
      ctx.lineTo(x2 - lead, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 600) < 540;
      const cssH = compact ? 470 : 325;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      // ── 1. GÓRNA STREFA: POZIOMY OSCYLATOR ──
      const oscH = compact ? 132 : 122;
      const railY = oscH - 28;
      const wallX = compact ? 20 : 38;
      const eqX = Math.round(wallX + (w - wallX - (compact ? 22 : 40)) * 0.56);
      const maxAmpPx = Math.min(eqX - wallX - 66, w - eqX - (compact ? 42 : 64), 145);
      const ampPx = maxAmpPx * (ph.A_cm / 12);
      const xPx = eqX + (ph.x / ph.A) * ampPx;
      const blockW = compact ? 40 : 48;
      const blockH = compact ? 32 : 36;
      const blockY = railY - blockH;

      ctx.save();
      // Szyna i ściana
      ctx.fillStyle = th.plateBg;
      ctx.fillRect(wallX - 12, 16, 12, railY - 16);
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(wallX, 16); ctx.lineTo(wallX, railY); ctx.lineTo(w - 18, railY);
      ctx.stroke();
      ctx.strokeStyle = th.inkSubtle;
      ctx.lineWidth = 1;
      for (let hy = 22; hy < railY; hy += 10) {
        ctx.beginPath(); ctx.moveTo(wallX - 11, hy + 6); ctx.lineTo(wallX - 1, hy); ctx.stroke();
      }
      for (let hx = wallX; hx < w - 22; hx += 14) {
        ctx.beginPath(); ctx.moveTo(hx, railY + 1); ctx.lineTo(hx - 6, railY + 8); ctx.stroke();
      }

      // Znaczniki -A, 0, +A
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = th.lineSep;
      [
        [eqX - ampPx, "−A"],
        [eqX, "0"],
        [eqX + ampPx, "+A"]
      ].forEach(([mx, lbl]) => {
        ctx.beginPath(); ctx.moveTo(mx, railY - 52); ctx.lineTo(mx, railY + 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = lbl === "0" ? th.inkMain : th.inkMuted;
        ctx.font = lbl === "0" ? "bold 10.5px monospace" : "10px monospace";
        ctx.textAlign = "center";
        ctx.fillText(lbl, mx, railY + 19);
        ctx.setLineDash([3, 3]);
      });
      ctx.setLineDash([]);

      // Sprężyna
      drawSpring(ctx, wallX, xPx - blockW / 2, blockY + blockH / 2, 11, 10, th.inkMuted);

      // Klocek
      ctx.fillStyle = th.goldSoft;
      drawRoundedRect(ctx, xPx - blockW / 2, blockY, blockW, blockH, 4);
      ctx.fill();
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = th.inkMain;
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("m", xPx, blockY + blockH / 2);

      // Wektory v i Fs
      const vMax = ph.A * ph.omega;
      const fMax = ph.k * ph.A;
      const vecMaxLen = compact ? 52 : 68;
      if (Math.abs(ph.v) > 1e-4 * vMax) {
        const vLen = (ph.v / vMax) * vecMaxLen;
        const vy = blockY - 14;
        drawArrow(ctx, xPx, vy, xPx + vLen, vy, th.blueCol, 2.4);
        drawHaloText(ctx, "v", xPx + vLen + (vLen > 0 ? 8 : -8), vy - 6, th.blueCol, th.surfaceBg, "italic bold 12px Georgia,serif", "center");
      }
      if (Math.abs(ph.Fs) > 1e-4 * fMax) {
        const fLen = (ph.Fs / fMax) * vecMaxLen;
        const fy = blockY + blockH * 0.5;
        const fStart = xPx + (fLen > 0 ? blockW / 2 : -blockW / 2);
        drawArrow(ctx, fStart, fy, fStart + fLen, fy, th.heatCol, 2.4);
        drawHaloSubText(ctx, "F", "s", fStart + fLen * 0.55, fy + 14, th.heatCol, th.surfaceBg, "italic bold 12px Georgia,serif", "9px sans-serif", "center");
      }
      ctx.restore();

      // ── 2. PARABOLA E_p(x) I SŁUPKI E_k, E_p, E_c ──
      const paraBox = compact
        ? { x: 14, y: oscH + 8, w: w - 28, h: 175 }
        : { x: 14, y: oscH + 10, w: Math.round(w * 0.60), h: h - oscH - 22 };
      const barBox = compact
        ? { x: 14, y: oscH + 196, w: w - 28, h: h - oscH - 208 }
        : { x: paraBox.x + paraBox.w + 18, y: oscH + 10, w: w - paraBox.w - 46, h: h - oscH - 22 };

      // Parabola
      const px0 = paraBox.x + 48;
      const py0 = paraBox.y + 20;
      const pw = Math.max(120, paraBox.w - 64);
      const phH = Math.max(90, paraBox.h - 56);
      const xLim = Math.max(0.12, ph.A * 1.15);
      const eLim = Math.max(ph.Ec * 1.18, 0.01);
      const X = (xv) => px0 + ((xv + xLim) / (2 * xLim)) * pw;
      const Y = (ev) => py0 + phH - (ev / eLim) * phH;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, px0, py0, pw, phH, 4);
      ctx.fill();

      // Siatka i oś x = 0
      ctx.strokeStyle = th.gridCol;
      ctx.lineWidth = 1;
      for (let j = 0; j <= 4; j++) {
        const yy = py0 + (phH * j) / 4;
        ctx.beginPath(); ctx.moveTo(px0, yy); ctx.lineTo(px0 + pw, yy); ctx.stroke();
      }
      ctx.strokeStyle = th.lineSep;
      ctx.beginPath(); ctx.moveTo(X(0), py0); ctx.lineTo(X(0), py0 + phH); ctx.stroke();

      // Linia E_c = const
      ctx.strokeStyle = th.greenCol;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(X(-ph.A), Y(ph.Ec));
      ctx.lineTo(X(ph.A), Y(ph.Ec));
      ctx.stroke();
      ctx.setLineDash([]);

      // Parabola E_p(x) = ½kx²
      ctx.strokeStyle = th.heatCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const xv = -ph.A + (2 * ph.A * i) / 80;
        const ev = 0.5 * ph.k * xv * xv;
        if (i === 0) ctx.moveTo(X(xv), Y(ev));
        else ctx.lineTo(X(xv), Y(ev));
      }
      ctx.stroke();

      // Odcinki pionowe E_p i E_k w bieżącym x
      const curX = X(ph.x);
      const curYp = Y(ph.Ep);
      const curYc = Y(ph.Ec);
      const curY0 = Y(0);

      ctx.strokeStyle = th.heatCol;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(curX, curY0); ctx.lineTo(curX, curYp); ctx.stroke();

      ctx.strokeStyle = th.blueCol;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(curX, curYp); ctx.lineTo(curX, curYc); ctx.stroke();

      ctx.beginPath(); ctx.arc(curX, curYp, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = th.inkMain; ctx.stroke();

      // Osie i opisy paraboli
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px0, py0 + phH); ctx.lineTo(px0 + pw, py0 + phH); ctx.stroke();

      ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText(fmtHalfUp(ph.Ec * 1000, 0), px0 - 6, Y(ph.Ec));
      ctx.fillText("0", px0 - 6, Y(0));
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText(`−${fmtHalfUp(ph.A_cm, 0)}`, X(-ph.A), py0 + phH + 5);
      ctx.fillText("0", X(0), py0 + phH + 5);
      ctx.fillText(`+${fmtHalfUp(ph.A_cm, 0)}`, X(ph.A), py0 + phH + 5);
      drawHaloText(ctx, "E [mJ]", px0 + 4, py0 - 9, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "left");
      drawHaloText(ctx, "Eₚ(x) = ½kx² · linia Eᶜ", px0 + pw, py0 - 9, th.inkMuted, th.surfaceBg, "600 10.5px sans-serif", "right");
      drawHaloText(ctx, "x [cm]", px0 + pw / 2, py0 + phH + 20, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "center", "top");
      ctx.restore();

      // ── 3. SŁUPKI E_k, E_p, E_c ──
      ctx.save();
      ctx.fillStyle = th.inkMain;
      ctx.font = "600 11px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("Bilans energii [mJ]", barBox.x, barBox.y + 11);

      const bars = [
        { label: "Eₖ", val: ph.Ek, col: th.blueCol },
        { label: "Eₚ", val: ph.Ep, col: th.heatCol },
        { label: "Eᶜ", val: ph.Ec, col: th.greenCol }
      ];
      const by0 = barBox.y + 24;
      const bChartH = Math.max(66, barBox.h - 46);
      const bSlot = barBox.w / 3;
      const bW = Math.min(44, bSlot * 0.56);

      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(barBox.x, by0 + bChartH); ctx.lineTo(barBox.x + barBox.w, by0 + bChartH); ctx.stroke();

      bars.forEach((b, idx) => {
        const cx = barBox.x + bSlot * idx + bSlot / 2;
        const frac = ph.Ec > 0 ? Math.max(0, Math.min(1, b.val / ph.Ec)) : 0;
        const bh = frac * (bChartH - 18);
        ctx.fillStyle = th.plateBg;
        drawRoundedRect(ctx, cx - bW / 2, by0 + 14, bW, bChartH - 14, 3);
        ctx.fill();

        if (bh > 0.5) {
          ctx.fillStyle = b.col;
          drawRoundedRect(ctx, cx - bW / 2, by0 + bChartH - bh, bW, bh, 3);
          ctx.fill();
        }
        ctx.fillStyle = th.inkMain;
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.fillText(fmtHalfUp(b.val * 1000, 1), cx, Math.max(by0 + 10, by0 + bChartH - bh - 5));
        ctx.fillStyle = b.col;
        ctx.font = "bold 12px Georgia,serif";
        ctx.fillText(b.label, cx, by0 + bChartH + 15);
      });
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (state.viewMode === "anim" && state.playing) {
        const k = Number(kInput.value);
        const m = Number(mInput.value);
        const omega = Math.sqrt(k / m);
        // Łagodna prędkość wizualna niezależna od skrajnego k/m
        const omegaDeg = (omega * 180) / Math.PI * 0.28;
        state.phiDeg = (state.phiDeg + omegaDeg * dt) % 360;
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    [aInput, kInput, mInput].forEach((inp) => inp.addEventListener("input", draw));
    phiInput.addEventListener("input", () => {
      state.phiDeg = Number(phiInput.value);
      draw();
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.preset === "eq") state.phiDeg = 90;
        else if (btn.dataset.preset === "half") state.phiDeg = 60;
        else if (btn.dataset.preset === "max") state.phiDeg = 0;
        draw();
      });
    });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); state.phiDeg = (state.phiDeg + 5) % 360; draw(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); state.phiDeg = (state.phiDeg + 355) % 360; draw(); }
    });

    bindModeControls(
      root,
      state,
      () => draw(),
      () => {
        state.viewMode = "anim";
        state.playing = true;
        aInput.value = "10";
        kInput.value = "20";
        mInput.value = "0.5";
        state.phiDeg = 60;
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);

    return {
      stop: () => {
        stopped = true;
        cancelAnimationFrame(rafId);
        observer.disconnect();
      },
      redraw: draw
    };
  }

  /* ===================================================================
     3. E1 — Prawo Coulomba i pole ładunków punktowych
     =================================================================== */
  function mountCoulombFieldSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja E1 · Elektrostatyka i superpozycja pól</p>
            <h3 class="sim-title">Prawo Coulomba i pole dwóch ładunków punktowych</h3>
          </div>
          <div class="sim-head-actions">
            <div class="sim-mode-switch" role="group" aria-label="Tryb wizualizacji">
              <button type="button" data-view="anim" aria-pressed="true">Animacja</button>
              <button type="button" data-view="static" aria-pressed="false">Statyczna</button>
            </div>
            <button type="button" class="quiet sim-play" data-action="play">Pauza</button>
            <button type="button" class="quiet sim-play" data-reset>Od początku</button>
          </div>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Dwa ładunki punktowe z wektorami siły Coulomba, siatką pola elektrycznego oraz przesuwalnym punktem próbnym P z wektorem natężenia pola"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Ładunek <i>q</i><sub>1</sub> <b class="mono" data-value="q1" aria-hidden="true"></b></span>
            <input type="range" min="-4" max="4" step="0.5" value="2" data-param="q1">
          </label>
          <label class="sim-range-wrap">
            <span>Ładunek <i>q</i><sub>2</sub> <b class="mono" data-value="q2" aria-hidden="true"></b></span>
            <input type="range" min="-4" max="4" step="0.5" value="2" data-param="q2">
          </label>
          <label class="sim-range-wrap">
            <span>Odległość <i>r</i> <b class="mono" data-value="r" aria-hidden="true"></b></span>
            <input type="range" min="0.15" max="0.60" step="0.01" value="0.30" data-param="r">
          </label>
          <label class="sim-range-wrap">
            <span>Punkt <i>x</i><sub>P</sub> <b class="mono" data-value="xp" aria-hidden="true"></b></span>
            <input type="range" min="-0.50" max="0.50" step="0.01" value="0.00" data-param="xp">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Konfiguracje ładunków">
          <button type="button" class="sim-preset" data-preset="same" aria-pressed="true">Jednoimienne +2/+2 μC</button>
          <button type="button" class="sim-preset" data-preset="dipole" aria-pressed="false">Dipol +2/−2 μC</button>
          <button type="button" class="sim-preset" data-preset="asym" aria-pressed="false">Asymetryczne +4/+1 μC</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Siła <i>F</i><sub>12</sub> = <i>F</i><sub>21</sub></span><strong class="mono" data-result="F"></strong></div>
          <div><span>Oddziaływanie</span><strong data-result="kind"></strong></div>
          <div><span>Składowa <i>E</i><sub>x</sub>(P)</span><strong class="mono" data-result="Ex"></strong></div>
          <div><span>Natężenie |<i>E</i>(P)|</span><strong class="mono" data-result="Emag"></strong></div>
        </div>
        <p class="sim-hint">Stała Coulomba <i>k</i> = 8,98755·10⁹ N·m²/C². Kliknij lub przeciągnij punkt próbny <b>P</b> wzdłuż osi <i>x</i>, aby zbadać superpozycję natężeń <b>E</b> = <b>E</b><sub>1</sub> + <b>E</b><sub>2</sub>.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const q1Input = root.querySelector('[data-param="q1"]');
    const q2Input = root.querySelector('[data-param="q2"]');
    const rInput = root.querySelector('[data-param="r"]');
    const xpInput = root.querySelector('[data-param="xp"]');
    const q1Out = root.querySelector('[data-value="q1"]');
    const q2Out = root.querySelector('[data-value="q2"]');
    const rOut = root.querySelector('[data-value="r"]');
    const xpOut = root.querySelector('[data-value="xp"]');
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outF = root.querySelector('[data-result="F"]');
    const outKind = root.querySelector('[data-result="kind"]');
    const outEx = root.querySelector('[data-result="Ex"]');
    const outEmag = root.querySelector('[data-result="Emag"]');

    const state = {
      viewMode: "anim",
      playing: true,
      clock: 0,
      dragging: false
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;
    let lastMap = null;

    function fieldAt(x, y, q1, q2, x1, x2) {
      let ex = 0, ey = 0;
      const dx1 = x - x1, dy1 = y;
      const d1sq = dx1 * dx1 + dy1 * dy1;
      if (d1sq > 1e-4) {
        const d1 = Math.sqrt(d1sq);
        const e1 = (K_COUL * q1 * 1e-6) / d1sq;
        ex += e1 * (dx1 / d1);
        ey += e1 * (dy1 / d1);
      }
      const dx2 = x - x2, dy2 = y;
      const d2sq = dx2 * dx2 + dy2 * dy2;
      if (d2sq > 1e-4) {
        const d2 = Math.sqrt(d2sq);
        const e2 = (K_COUL * q2 * 1e-6) / d2sq;
        ex += e2 * (dx2 / d2);
        ey += e2 * (dy2 / d2);
      }
      return { ex, ey, mag: Math.hypot(ex, ey) };
    }

    function computePhysics() {
      const q1 = Number(q1Input.value);
      const q2 = Number(q2Input.value);
      const r = Number(rInput.value);
      const xp = Number(xpInput.value);
      const x1 = -r / 2;
      const x2 = r / 2;
      const F = (K_COUL * Math.abs(q1 * q2) * 1e-12) / (r * r);
      let kind = "brak (ładunek zerowy)";
      if (q1 * q2 > 0) kind = "odpychanie";
      else if (q1 * q2 < 0) kind = "przyciąganie";

      const nearCharge = Math.abs(xp - x1) < 0.016 || Math.abs(xp - x2) < 0.016;
      let exK = 0, emagK = 0;
      if (!nearCharge) {
        const fp = fieldAt(xp, 0, q1, q2, x1, x2);
        exK = fp.ex / 1000;
        emagK = fp.mag / 1000;
      }
      return { q1, q2, r, xp, x1, x2, F, kind, nearCharge, exK, emagK };
    }

    function syncUI(ph) {
      q1Out.textContent = `${fmtSigned(ph.q1, 1)} μC`;
      q2Out.textContent = `${fmtSigned(ph.q2, 1)} μC`;
      rOut.textContent = `${fmtHalfUp(ph.r, 2)} m`;
      xpOut.textContent = `${fmtSigned(ph.xp, 2)} m`;

      outF.textContent = `${fmtHalfUp(ph.F, 2)} N`;
      outKind.textContent = ph.kind;
      if (ph.nearCharge) {
        outEx.textContent = "∞ (przy ładunku)";
        outEmag.textContent = "∞";
      } else {
        outEx.textContent = `${fmtSigned(ph.exK, 1)} kN/C`;
        outEmag.textContent = `${fmtHalfUp(ph.emagK, 1)} kN/C`;
      }

      presetBtns.forEach((b) => {
        const pr = b.dataset.preset;
        const m =
          (pr === "same" && ph.q1 === 2 && ph.q2 === 2 && Math.abs(ph.r - 0.30) < 0.001) ||
          (pr === "dipole" && ph.q1 === 2 && ph.q2 === -2 && Math.abs(ph.r - 0.30) < 0.001) ||
          (pr === "asym" && ph.q1 === 4 && ph.q2 === 1 && Math.abs(ph.r - 0.30) < 0.001);
        b.setAttribute("aria-pressed", String(m));
      });
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 600) < 540;
      const cssH = compact ? 280 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      const padX = 24;
      const worldHalfX = 0.56;
      const scale = (w - 2 * padX) / (2 * worldHalfX);
      const cx = w / 2;
      const cy = Math.round(h * 0.48);
      const X = (xm) => cx + xm * scale;
      const Y = (ym) => cy - ym * scale;
      lastMap = { cx, scale, worldHalfX, cy };

      // Siatka wektorów pola E(x, y)
      ctx.save();
      const cols = compact ? 13 : 19;
      const rows = compact ? 7 : 9;
      const worldHalfY = (h * 0.44) / scale;
      for (let i = 0; i < cols; i++) {
        const xm = -worldHalfX + ((i + 0.5) / cols) * 2 * worldHalfX;
        for (let j = 0; j < rows; j++) {
          const ym = -worldHalfY + ((j + 0.5) / rows) * 2 * worldHalfY;
          if (Math.hypot(xm - ph.x1, ym) < 0.06 || Math.hypot(xm - ph.x2, ym) < 0.06) continue;
          const f = fieldAt(xm, ym, ph.q1, ph.q2, ph.x1, ph.x2);
          if (f.mag < 1e3) continue;
          const alpha = Math.min(0.62, 0.14 + Math.log10(1 + f.mag / 4e4) * 0.28);
          const len = Math.min(18, Math.max(8, 8 + Math.log10(1 + f.mag / 5e4) * 6));
          const ux = f.ex / f.mag;
          const uy = -f.ey / f.mag;
          const px = X(xm), py = Y(ym);
          const pulse = state.viewMode === "anim" && state.playing ? 0.5 + 0.5 * Math.sin(state.clock * 2.5 - Math.hypot(xm, ym) * 14) : 0;
          ctx.globalAlpha = Math.min(0.85, alpha + pulse * 0.12);
          drawArrow(ctx, px - ux * len * 0.45, py - uy * len * 0.45, px + ux * len * 0.55, py + uy * len * 0.55, th.inkMuted, 1.3);
        }
      }
      ctx.restore();

      // Oś x i podziałka
      ctx.save();
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(padX, cy); ctx.lineTo(w - padX, cy); ctx.stroke();
      ctx.fillStyle = th.inkSubtle;
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      [-0.4, -0.2, 0, 0.2, 0.4].forEach((xv) => {
        const px = X(xv);
        ctx.beginPath(); ctx.moveTo(px, cy - 4); ctx.lineTo(px, cy + 4); ctx.stroke();
        ctx.fillText(xv === 0 ? "0" : `${fmtSigned(xv, 1)} m`, px, h - 10);
      });
      ctx.restore();

      // Odcinek odległości r między ładunkami
      const q1x = X(ph.x1), q2x = X(ph.x2);
      ctx.save();
      const dimY = cy + (compact ? 42 : 48);
      ctx.strokeStyle = th.inkMuted;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(q1x, cy + 18); ctx.lineTo(q1x, dimY + 4);
      ctx.moveTo(q2x, cy + 18); ctx.lineTo(q2x, dimY + 4);
      ctx.moveTo(q1x, dimY); ctx.lineTo(q2x, dimY);
      ctx.stroke();
      drawHaloText(ctx, `r = ${fmtHalfUp(ph.r, 2)} m`, (q1x + q2x) / 2, dimY + 13, th.inkMuted, th.surfaceBg, "10.5px monospace", "center");
      ctx.restore();

      // Wektory wzajemnej siły Coulomba
      if (ph.q1 * ph.q2 !== 0) {
        const repel = ph.q1 * ph.q2 > 0;
        const fLen = Math.min(72, Math.max(24, Math.sqrt(ph.F) * 58));
        const d1 = repel ? -1 : 1;
        const d2 = repel ? 1 : -1;
        const fy = cy - 28;
        drawArrow(ctx, q1x, fy, q1x + d1 * fLen, fy, th.goldCol, 2.6);
        drawArrow(ctx, q2x, fy, q2x + d2 * fLen, fy, th.goldCol, 2.6);
        drawHaloSubText(ctx, "F", "21", q1x + d1 * (fLen * 0.55), fy - 12, th.goldCol, th.surfaceBg, "italic bold 11.5px Georgia,serif", "9px sans-serif", "center");
        drawHaloSubText(ctx, "F", "12", q2x + d2 * (fLen * 0.55), fy - 12, th.goldCol, th.surfaceBg, "italic bold 11.5px Georgia,serif", "9px sans-serif", "center");
      }

      // Ładunki q1 i q2
      function drawCharge(xPx, qVal, idx) {
        const rad = qVal === 0 ? 14 : Math.min(24, 14 + Math.abs(qVal) * 2.2);
        const col = qVal > 0 ? th.heatCol : (qVal < 0 ? th.blueCol : th.inkSubtle);
        ctx.save();
        ctx.beginPath(); ctx.arc(xPx, cy, rad, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = th.surfaceBg;
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 13px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(qVal > 0 ? "+" : (qVal < 0 ? "−" : "0"), xPx, cy + 0.5);
        drawHaloText(ctx, `q${toSub(idx)} = ${fmtSigned(qVal, 1)} μC`, xPx, cy + rad + 13, th.inkMain, th.surfaceBg, "10px monospace", "center");
        ctx.restore();
      }
      drawCharge(q1x, ph.q1, 1);
      drawCharge(q2x, ph.q2, 2);

      // Punkt próbny P i wektor E(P)
      const px = X(ph.xp);
      ctx.save();
      if (!ph.nearCharge && ph.emagK > 1) {
        const dir = ph.exK >= 0 ? 1 : -1;
        const eLen = Math.min(76, Math.max(20, 14 + Math.log10(1 + ph.emagK / 80) * 32));
        drawArrow(ctx, px, cy, px + dir * eLen, cy, th.greenCol, 3.0);
        drawHaloText(ctx, "E(P)", px + dir * eLen, cy - 13, th.greenCol, th.surfaceBg, "bold 11px sans-serif", "center");
      }
      ctx.beginPath(); ctx.arc(px, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2.8; ctx.strokeStyle = th.greenCol; ctx.stroke();
      drawHaloText(ctx, "P", px, cy + 20, th.greenCol, th.surfaceBg, "bold 12px Georgia,serif", "center");
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.viewMode === "anim" && state.playing) {
        state.clock += dt;
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    function setProbeFromClientX(clientX) {
      if (!lastMap) return;
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const xm = Math.max(-0.5, Math.min(0.5, (px - lastMap.cx) / lastMap.scale));
      xpInput.value = String((Math.round(xm * 100) / 100).toFixed(2));
      draw();
    }

    canvas.addEventListener("pointerdown", (e) => {
      state.dragging = true;
      canvas.setPointerCapture(e.pointerId);
      setProbeFromClientX(e.clientX);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!state.dragging) return;
      setProbeFromClientX(e.clientX);
    });
    canvas.addEventListener("pointerup", () => { state.dragging = false; });
    canvas.addEventListener("pointercancel", () => { state.dragging = false; });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); xpInput.value = String(Math.min(0.5, Number(xpInput.value) + 0.02).toFixed(2)); draw(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); xpInput.value = String(Math.max(-0.5, Number(xpInput.value) - 0.02).toFixed(2)); draw(); }
    });

    [q1Input, q2Input, rInput, xpInput].forEach((inp) => inp.addEventListener("input", draw));

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const pr = btn.dataset.preset;
        if (pr === "same") { q1Input.value = "2"; q2Input.value = "2"; rInput.value = "0.30"; xpInput.value = "0.00"; }
        else if (pr === "dipole") { q1Input.value = "2"; q2Input.value = "-2"; rInput.value = "0.30"; xpInput.value = "0.00"; }
        else if (pr === "asym") { q1Input.value = "4"; q2Input.value = "1"; rInput.value = "0.30"; xpInput.value = "0.05"; }
        draw();
      });
    });

    bindModeControls(
      root,
      state,
      () => draw(),
      () => {
        state.viewMode = "anim";
        state.playing = true;
        q1Input.value = "2";
        q2Input.value = "2";
        rInput.value = "0.30";
        xpInput.value = "0.00";
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);

    return {
      stop: () => {
        stopped = true;
        cancelAnimationFrame(rafId);
        observer.disconnect();
      },
      redraw: draw
    };
  }

  /* ===================================================================
     4. P4 — Opór przewodnika (R = ρ·l/S) i zależność R(T)
     =================================================================== */
  function mountWireResistanceSim(root) {
    const MATERIALS = {
      cu: { name: "Miedź", rho0: 1.72e-8, alpha: 3.9e-3 },
      al: { name: "Aluminium", rho0: 2.82e-8, alpha: 4.0e-3 },
      w: { name: "Wolfram", rho0: 5.60e-8, alpha: 4.5e-3 },
      kon: { name: "Konstantan", rho0: 4.90e-7, alpha: 0.01e-3 },
      nic: { name: "Nichrom", rho0: 1.10e-6, alpha: 0.4e-3 }
    };

    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja P4 · Opór przewodnika i model mikroskopowy</p>
            <h3 class="sim-title">Opór elektryczny drutu: <i>R</i> = <i>ρ</i>(<i>T</i>)·<i>l</i>/<i>S</i></h3>
          </div>
          <div class="sim-head-actions">
            <div class="sim-mode-switch" role="group" aria-label="Tryb wizualizacji">
              <button type="button" data-view="anim" aria-pressed="true">Animacja</button>
              <button type="button" data-view="static" aria-pressed="false">Statyczna</button>
            </div>
            <button type="button" class="quiet sim-play" data-action="play">Pauza</button>
            <button type="button" class="quiet sim-play" data-reset>Od początku</button>
          </div>
        </div>
        <div class="sim-presets" role="group" aria-label="Materiał przewodnika" style="margin-bottom:8px;">
          <button type="button" class="sim-preset" data-mat="cu" aria-pressed="true">Miedź</button>
          <button type="button" class="sim-preset" data-mat="al" aria-pressed="false">Aluminium</button>
          <button type="button" class="sim-preset" data-mat="w" aria-pressed="false">Wolfram</button>
          <button type="button" class="sim-preset" data-mat="kon" aria-pressed="false">Konstantan</button>
          <button type="button" class="sim-preset" data-mat="nic" aria-pressed="false">Nichrom</button>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Przekrój przewodnika z drgającymi jonami sieci i płynącymi elektronami, cyfrowym omomierzem oraz mini-wykresem R(T)"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Długość <i>l</i> <b class="mono" data-value="len" aria-hidden="true"></b></span>
            <input type="range" min="0.5" max="10" step="0.5" value="10" data-param="len">
          </label>
          <label class="sim-range-wrap">
            <span>Przekrój <i>S</i> <b class="mono" data-value="area" aria-hidden="true"></b></span>
            <input type="range" min="0.10" max="2.00" step="0.05" value="0.50" data-param="area">
          </label>
          <label class="sim-range-wrap">
            <span>Temperatura <i>T</i> <b class="mono" data-value="temp" aria-hidden="true"></b></span>
            <input type="range" min="0" max="300" step="5" value="20" data-param="temp">
          </label>
        </div>
        <div class="sim-telemetry">
          <div><span>Opór <i>R</i>(<i>T</i>)</span><strong class="mono" data-result="r"></strong></div>
          <div><span>Opór <i>R</i>(20 °C)</span><strong class="mono" data-result="r20"></strong></div>
          <div><span>Zmiana Δ<i>R</i>/<i>R</i><sub>0</sub></span><strong class="mono" data-result="delta"></strong></div>
          <div><span>Opór właściwy <i>ρ</i><sub>0</sub></span><strong class="mono" data-result="rho"></strong></div>
          <div><span>Współczynnik <i>α</i></span><strong class="mono" data-result="alpha"></strong></div>
        </div>
        <p class="sim-hint">Temperatura odniesienia <i>T</i><sub>0</sub> = 20 °C: <i>ρ</i>(<i>T</i>) = <i>ρ</i><sub>0</sub>[1 + <i>α</i>(<i>T</i> − <i>T</i><sub>0</sub>)]. Wzrost temperatury zwiększa amplitudę drgań jonów sieci i utrudnia dryf elektronów.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const lenInput = root.querySelector('[data-param="len"]');
    const areaInput = root.querySelector('[data-param="area"]');
    const tempInput = root.querySelector('[data-param="temp"]');
    const lenOut = root.querySelector('[data-value="len"]');
    const areaOut = root.querySelector('[data-value="area"]');
    const tempOut = root.querySelector('[data-value="temp"]');
    const matBtns = [...root.querySelectorAll("[data-mat]")];
    const outR = root.querySelector('[data-result="r"]');
    const outR20 = root.querySelector('[data-result="r20"]');
    const outDelta = root.querySelector('[data-result="delta"]');
    const outRho = root.querySelector('[data-result="rho"]');
    const outAlpha = root.querySelector('[data-result="alpha"]');

    const state = {
      viewMode: "anim",
      playing: true,
      matKey: "cu",
      clock: 0
    };

    const electrons = Array.from({ length: 24 }, (_, i) => ({
      u: (i / 24 + (i % 3) * 0.04) % 1,
      v: 0.14 + ((i * 0.37) % 0.72),
      spd: 0.75 + (i % 5) * 0.11
    }));

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function fmtRes(val) {
      if (val < 10) return `${fmtHalfUp(val, 3)} Ω`;
      if (val < 100) return `${fmtHalfUp(val, 2)} Ω`;
      return `${fmtHalfUp(val, 1)} Ω`;
    }

    function fmtSci(val) {
      const exp = Math.floor(Math.log10(val));
      const mant = val / Math.pow(10, exp);
      return `${fmtHalfUp(mant, 2)}·10${toSup(exp)} Ω·m`;
    }

    function computePhysics() {
      const mat = MATERIALS[state.matKey];
      const len = Number(lenInput.value);
      const areaMm2 = Number(areaInput.value);
      const areaM2 = areaMm2 * 1e-6;
      const temp = Number(tempInput.value);
      const dT = temp - 20;
      const factor = 1 + mat.alpha * dT;
      const r20 = (mat.rho0 * len) / areaM2;
      const r = r20 * factor;
      const deltaPct = (factor - 1) * 100;
      return { mat, len, areaMm2, temp, dT, factor, r20, r, deltaPct };
    }

    function syncUI(ph) {
      lenOut.textContent = `${fmtHalfUp(ph.len, 1)} m`;
      areaOut.textContent = `${fmtHalfUp(ph.areaMm2, 2)} mm²`;
      tempOut.textContent = `${Math.round(ph.temp)} °C`;
      outR.textContent = fmtRes(ph.r);
      outR20.textContent = fmtRes(ph.r20);
      outDelta.textContent = `${fmtSigned(ph.deltaPct, 2)}%`;
      outRho.textContent = fmtSci(ph.mat.rho0);
      outAlpha.textContent = `${fmtHalfUp(ph.mat.alpha * 1e3, 2)}·10⁻³ K⁻¹`;
      matBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mat === state.matKey)));
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 600) < 540;
      const cssH = compact ? 420 : 285;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      const wireBox = compact
        ? { x: 14, y: 12, w: w - 28, h: 196 }
        : { x: 14, y: 12, w: Math.round(w * 0.56), h: h - 24 };
      const plotBox = compact
        ? { x: 14, y: 222, w: w - 28, h: h - 234 }
        : { x: wireBox.x + wireBox.w + 18, y: 12, w: w - wireBox.w - 46, h: h - 24 };

      // ── 1. DRUT, JONY SIECI, ELEKTRONY I OMOMIERZ ──
      const omW = Math.min(188, wireBox.w * 0.65);
      const omH = 38;
      const omX = wireBox.x + (wireBox.w - omW) / 2;
      const omY = wireBox.y + 8;

      const maxWireW = wireBox.w - 44;
      const visWireW = Math.max(82, maxWireW * (0.28 + 0.72 * (ph.len / 10)));
      const visWireH = Math.max(32, Math.min(78, 22 + Math.sqrt(ph.areaMm2) * 38));
      const wireX = wireBox.x + (wireBox.w - visWireW) / 2;
      const wireCy = wireBox.y + wireBox.h * 0.60;
      const wireY = wireCy - visWireH / 2;

      ctx.save();
      // Przewody do omomierza
      ctx.strokeStyle = th.inkMuted;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(omX, omY + omH / 2);
      ctx.lineTo(wireX - 14, omY + omH / 2);
      ctx.lineTo(wireX - 14, wireCy);
      ctx.lineTo(wireX, wireCy);
      ctx.moveTo(omX + omW, omY + omH / 2);
      ctx.lineTo(wireX + visWireW + 14, omY + omH / 2);
      ctx.lineTo(wireX + visWireW + 14, wireCy);
      ctx.lineTo(wireX + visWireW, wireCy);
      ctx.stroke();

      // Cyfrowy omomierz
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, omX, omY, omW, omH, 6);
      ctx.fill();
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = th.inkSubtle;
      ctx.font = "bold 9.5px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("Ω", omX + 10, omY + omH / 2);
      ctx.fillStyle = th.inkMain;
      ctx.font = "bold 16px monospace";
      ctx.textAlign = "right";
      ctx.fillText(fmtRes(ph.r), omX + omW - 10, omY + omH / 2 + 1);

      // Korpus przewodnika (kolor delikatnie wg materiału)
      const tNorm = Math.max(0, Math.min(1, ph.temp / 300));
      const wireFill = state.matKey === "cu"
        ? (th.isDark ? "rgba(210,120,70,0.22)" : "rgba(184,96,42,0.16)")
        : state.matKey === "w"
          ? (th.isDark ? "rgba(160,175,195,0.20)" : "rgba(95,105,120,0.14)")
          : (th.isDark ? "rgba(130,150,180,0.18)" : "rgba(70,90,115,0.12)");
      ctx.fillStyle = wireFill;
      ctx.fillRect(wireX, wireY, visWireW, visWireH);
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 2;
      ctx.strokeRect(wireX, wireY, visWireW, visWireH);

      // Sieć drgających jonów (amplituda rośnie z temperaturą T)
      const vibAmp = 0.8 + tNorm * 5.2;
      const ionCols = Math.max(4, Math.round(visWireW / 34));
      const ionRows = Math.max(2, Math.round(visWireH / 24));
      for (let c = 0; c < ionCols; c++) {
        for (let r = 0; r < ionRows; r++) {
          const seed = c * 1.9 + r * 3.1;
          const ix = wireX + ((c + 0.5) / ionCols) * visWireW + Math.sin(state.clock * 14 + seed) * vibAmp;
          const iy = wireY + ((r + 0.5) / ionRows) * visWireH + Math.cos(state.clock * 17 + seed * 1.3) * vibAmp;
          ctx.beginPath();
          ctx.arc(ix, iy, 5.2, 0, Math.PI * 2);
          ctx.fillStyle = tNorm > 0.5 ? th.heatSoft : th.plateBg;
          ctx.fill();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = tNorm > 0.5 ? th.heatCol : th.inkSubtle;
          ctx.stroke();
          ctx.fillStyle = tNorm > 0.5 ? th.heatCol : th.inkMuted;
          ctx.font = "bold 9px monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("+", ix, iy + 0.5);
        }
      }

      // Elektrony dryfu
      electrons.forEach((el) => {
        const ex = wireX + 5 + el.u * (visWireW - 10);
        const ey = wireY + 5 + el.v * (visWireH - 10);
        ctx.beginPath();
        ctx.arc(ex, ey, 2.7, 0, Math.PI * 2);
        ctx.fillStyle = th.blueCol;
        ctx.fill();
      });

      // Wymiary l i S
      const dy = wireY + visWireH + 14;
      ctx.strokeStyle = th.inkMuted;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(wireX, dy - 4); ctx.lineTo(wireX, dy + 4);
      ctx.moveTo(wireX + visWireW, dy - 4); ctx.lineTo(wireX + visWireW, dy + 4);
      ctx.moveTo(wireX, dy); ctx.lineTo(wireX + visWireW, dy);
      ctx.stroke();
      drawHaloText(ctx, `l = ${fmtHalfUp(ph.len, 1)} m · S = ${fmtHalfUp(ph.areaMm2, 2)} mm²`, wireX + visWireW / 2, dy + 14, th.inkMain, th.surfaceBg, "10.5px monospace", "center");
      ctx.restore();

      // ── 2. MINI-WYKRES R(T) ──
      const gx = plotBox.x + 48;
      const gy = plotBox.y + 28;
      const gw = Math.max(110, plotBox.w - 64);
      const gh = Math.max(96, plotBox.h - 70);
      const rAt300 = ph.r20 * (1 + ph.mat.alpha * 280);
      const rMax = Math.max(rAt300 * 1.15, ph.r20 * 1.25);
      const X = (tt) => gx + (tt / 300) * gw;
      const Y = (rv) => gy + gh - (rv / rMax) * gh;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, gx, gy, gw, gh, 4);
      ctx.fill();
      ctx.strokeStyle = th.gridCol;
      ctx.lineWidth = 1;
      for (let i = 0; i <= 3; i++) {
        const px = gx + (gw * i) / 3;
        ctx.beginPath(); ctx.moveTo(px, gy); ctx.lineTo(px, gy + gh); ctx.stroke();
      }
      for (let j = 0; j <= 4; j++) {
        const py = gy + (gh * j) / 4;
        ctx.beginPath(); ctx.moveTo(gx, py); ctx.lineTo(gx + gw, py); ctx.stroke();
      }

      // Linia odniesienia R(20 °C)
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(gx, Y(ph.r20)); ctx.lineTo(gx + gw, Y(ph.r20)); ctx.stroke();
      ctx.setLineDash([]);

      // Prosta R(T)
      ctx.strokeStyle = th.heatCol;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(ph.r20 * (1 + ph.mat.alpha * -20)));
      ctx.lineTo(X(300), Y(rAt300));
      ctx.stroke();

      // Punkt bieżący
      const mx = X(ph.temp), my = Y(ph.r);
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = th.blueCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, gy + gh); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(mx, my, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = th.heatCol; ctx.stroke();

      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();

      ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText(fmtHalfUp(rMax, rMax < 10 ? 2 : 1), gx - 5, gy + 2);
      ctx.fillText(fmtHalfUp(ph.r20, ph.r20 < 10 ? 2 : 1), gx - 5, Y(ph.r20));
      ctx.fillText("0", gx - 5, gy + gh);

      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [0, 100, 200, 300].forEach((tt) => ctx.fillText(String(tt), X(tt), gy + gh + 5));
      drawHaloText(ctx, "R [Ω]", gx + 2, gy - 11, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "left");
      drawHaloText(ctx, `${ph.mat.name} · R(T)`, gx + gw, gy - 11, th.heatCol, th.surfaceBg, "600 10.5px sans-serif", "right");
      drawHaloText(ctx, "T [°C]", gx + gw / 2, gy + gh + 20, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "center", "top");
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.viewMode === "anim" && state.playing) {
        state.clock += dt;
        const ph = computePhysics();
        const driftScale = Math.max(0.08, Math.min(0.45, 0.34 / Math.sqrt(ph.factor)));
        electrons.forEach((el) => {
          el.u = (el.u + el.spd * driftScale * dt) % 1;
        });
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    matBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.matKey = btn.dataset.mat;
        draw();
      });
    });

    [lenInput, areaInput, tempInput].forEach((inp) => inp.addEventListener("input", draw));

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); tempInput.value = String(Math.min(300, Number(tempInput.value) + 10)); draw(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); tempInput.value = String(Math.max(0, Number(tempInput.value) - 10)); draw(); }
    });

    bindModeControls(
      root,
      state,
      () => draw(),
      () => {
        state.viewMode = "anim";
        state.playing = true;
        state.matKey = "cu";
        lenInput.value = "10";
        areaInput.value = "0.50";
        tempInput.value = "20";
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);

    return {
      stop: () => {
        stopped = true;
        cancelAnimationFrame(rafId);
        observer.disconnect();
      },
      redraw: draw
    };
  }

  /* ===================================================================
     5. MG01 — Źródła pola magnetycznego (przewodnik i zwojnica)
     =================================================================== */
  function mountMagSourcesSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja MG01 · Magnetyzm i reguła prawej dłoni</p>
            <h3 class="sim-title">Źródła pola magnetycznego: przewodnik prostoliniowy i zwojnica</h3>
          </div>
          <div class="sim-head-actions">
            <div class="sim-mode-switch" role="group" aria-label="Tryb wizualizacji">
              <button type="button" data-view="anim" aria-pressed="true">Animacja</button>
              <button type="button" data-view="static" aria-pressed="false">Statyczna</button>
            </div>
            <button type="button" class="quiet sim-play" data-action="play">Pauza</button>
            <button type="button" class="quiet sim-play" data-reset>Od początku</button>
          </div>
        </div>
        <div class="sim-presets" role="group" aria-label="Źródło pola" style="margin-bottom:8px;">
          <button type="button" class="sim-preset" data-src="wire" aria-pressed="true">Przewodnik prostoliniowy</button>
          <button type="button" class="sim-preset" data-src="coil" aria-pressed="false">Zwojnica</button>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Przekrój przewodnika prostoliniowego lub zwojnicy z liniami indukcji magnetycznej B, animowanymi punktami kierunkowymi i igłą kompasu"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Prąd <i>I</i> <b class="mono" data-value="I" aria-hidden="true"></b></span>
            <input type="range" min="-10" max="10" step="0.5" value="5" data-param="I">
          </label>
          <label class="sim-range-wrap" data-wrap="r">
            <span>Odległość <i>r</i> <b class="mono" data-value="r" aria-hidden="true"></b></span>
            <input type="range" min="1" max="10" step="0.5" value="2" data-param="r">
          </label>
          <label class="sim-range-wrap" data-wrap="N" hidden>
            <span>Liczba zwojów <i>N</i> <b class="mono" data-value="N" aria-hidden="true"></b></span>
            <input type="range" min="50" max="500" step="10" value="200" data-param="N">
          </label>
          <label class="sim-range-wrap" data-wrap="l" hidden>
            <span>Długość <i>l</i> <b class="mono" data-value="l" aria-hidden="true"></b></span>
            <input type="range" min="5" max="25" step="1" value="10" data-param="l">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Przypadki kontrolne">
          <button type="button" class="sim-preset" data-preset="w2">Przewód: I = 5 A, r = 2 cm</button>
          <button type="button" class="sim-preset" data-preset="w4">Przewód: I = 5 A, r = 4 cm</button>
          <button type="button" class="sim-preset" data-preset="wrev">Odwróć prąd (I = −5 A)</button>
          <button type="button" class="sim-preset" data-preset="coilref">Zwojnica: N = 200, l = 10 cm, I = 2 A</button>
          <button type="button" class="sim-preset" data-preset="zero">I = 0 A</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Indukcja <i>B</i></span><strong class="mono" data-result="B"></strong></div>
          <div><span>Zwrot prądu / pola</span><strong data-result="sense"></strong></div>
          <div><span>Orientacja igły</span><strong class="mono" data-result="needle"></strong></div>
          <div><span>Geometria</span><strong class="mono" data-result="geom"></strong></div>
          <div><span>Wzór</span><strong data-result="formula"></strong></div>
        </div>
        <p class="sim-hint">Przenikalność próżni <i>μ</i><sub>0</sub> = 4π·10⁻⁷ T·m/A. Odwrócenie znaku prądu <i>I</i> obraca linie pola <b>B</b> i igłę kompasu (N — czerwony) dokładnie o 180°.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const srcBtns = [...root.querySelectorAll("[data-src]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const iInput = root.querySelector('[data-param="I"]');
    const rInput = root.querySelector('[data-param="r"]');
    const nInput = root.querySelector('[data-param="N"]');
    const lInput = root.querySelector('[data-param="l"]');
    const iOut = root.querySelector('[data-value="I"]');
    const rOut = root.querySelector('[data-value="r"]');
    const nOut = root.querySelector('[data-value="N"]');
    const lOut = root.querySelector('[data-value="l"]');
    const wrapR = root.querySelector('[data-wrap="r"]');
    const wrapN = root.querySelector('[data-wrap="N"]');
    const wrapL = root.querySelector('[data-wrap="l"]');
    const outB = root.querySelector('[data-result="B"]');
    const outSense = root.querySelector('[data-result="sense"]');
    const outNeedle = root.querySelector('[data-result="needle"]');
    const outGeom = root.querySelector('[data-result="geom"]');
    const outFormula = root.querySelector('[data-result="formula"]');

    const state = {
      viewMode: "anim",
      playing: true,
      src: "wire",
      clock: 0
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const I = Number(iInput.value);
      const rCm = Number(rInput.value);
      const N = Number(nInput.value);
      const lCm = Number(lInput.value);
      const rM = rCm / 100;
      const lM = lCm / 100;
      if (state.src === "wire") {
        const B = (MU_0 * Math.abs(I)) / (2 * Math.PI * rM);
        return { I, rCm, N, lCm, B, uT: B * 1e6, mT: B * 1e3, nDens: 0 };
      }
      const nDens = N / lM;
      const B = MU_0 * nDens * Math.abs(I);
      return { I, rCm, N, lCm, B, uT: B * 1e6, mT: B * 1e3, nDens };
    }

    function syncUI(ph) {
      const isWire = state.src === "wire";
      wrapR.hidden = !isWire;
      wrapN.hidden = isWire;
      wrapL.hidden = isWire;
      srcBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.src === state.src)));

      iOut.textContent = `${fmtSigned(ph.I, 1)} A`;
      rOut.textContent = `${fmtHalfUp(ph.rCm, 1)} cm`;
      nOut.textContent = `${ph.N}`;
      lOut.textContent = `${ph.lCm} cm`;

      if (isWire) {
        outB.textContent = `${fmtHalfUp(ph.uT, 1)} μT`;
        outSense.textContent = ph.I > 0 ? "⊙ (do nas) · CCW" : (ph.I < 0 ? "⊗ (od nas) · CW" : "brak prądu");
        outNeedle.textContent = ph.I > 0 ? "90° (↑)" : (ph.I < 0 ? "270° (↓)" : "—");
        outGeom.textContent = `r = ${fmtHalfUp(ph.rCm, 1)} cm`;
        outFormula.innerHTML = "<i>B</i> = <i>μ</i><sub>0</sub><i>I</i> / (2π<i>r</i>)";
      } else {
        outB.textContent = `${fmtHalfUp(ph.mT, 2)} mT`;
        outSense.textContent = ph.I > 0 ? "N po prawej (→)" : (ph.I < 0 ? "N po lewej (←)" : "brak pola");
        outNeedle.textContent = ph.I > 0 ? "0° (→)" : (ph.I < 0 ? "180° (←)" : "—");
        outGeom.textContent = `n = ${Math.round(ph.nDens)} m⁻¹`;
        outFormula.innerHTML = "<i>B</i> = <i>μ</i><sub>0</sub>(<i>N</i>/<i>l</i>)<i>I</i>";
      }
    }

    function drawCompass(ctx, cx, cy, angleRad, radius, active, th) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fillStyle = th.plateBg; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = th.inkMain; ctx.stroke();

      ctx.rotate(angleRad);
      const half = radius - 4;
      const hw = 5.5;
      // Biegun N (czerwony / heat)
      ctx.beginPath();
      ctx.moveTo(half, 0); ctx.lineTo(0, -hw); ctx.lineTo(0, hw); ctx.closePath();
      ctx.fillStyle = active ? th.heatCol : th.inkSubtle;
      ctx.fill();
      // Biegun S (niebieski / szary)
      ctx.beginPath();
      ctx.moveTo(-half, 0); ctx.lineTo(0, -hw); ctx.lineTo(0, hw); ctx.closePath();
      ctx.fillStyle = active ? th.blueCol : th.lineSep;
      ctx.fill();

      ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.restore();
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 600) < 540;
      const cssH = compact ? 410 : 290;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      const fieldBox = compact
        ? { x: 12, y: 12, w: w - 24, h: 222 }
        : { x: 12, y: 12, w: Math.round(w * 0.59), h: h - 24 };
      const plotBox = compact
        ? { x: 12, y: 246, w: w - 24, h: h - 258 }
        : { x: fieldBox.x + fieldBox.w + 18, y: 12, w: w - fieldBox.w - 42, h: h - 24 };

      const fcx = fieldBox.x + fieldBox.w / 2;
      const fcy = fieldBox.y + fieldBox.h / 2;

      if (state.src === "wire") {
        // Koncentryczne okręgi pola B wokół przewodu
        const maxRad = Math.min(fieldBox.w, fieldBox.h) * 0.44;
        const rScale = maxRad / 10;
        const alphaBase = Math.abs(ph.I) > 0 ? 0.28 + 0.55 * (Math.abs(ph.I) / 10) : 0.14;

        ctx.save();
        [2, 4, 6, 8, 10].forEach((rc) => {
          const rad = rc * rScale;
          ctx.beginPath(); ctx.arc(fcx, fcy, rad, 0, Math.PI * 2);
          ctx.strokeStyle = th.blueCol;
          ctx.globalAlpha = Math.max(0.12, alphaBase * (1 - rc / 18));
          ctx.lineWidth = Math.abs(rc - ph.rCm) < 0.35 ? 2.2 : 1.2;
          ctx.stroke();

          // Animowane punkty kierunkowe na okręgach (CCW dla I > 0, CW dla I < 0)
          if (ph.I !== 0) {
            const dir = ph.I > 0 ? -1 : 1; // w układzie Canvas y w dół: CCW to malejący kąt!
            const nDots = rc >= 6 ? 4 : 3;
            const speed = (0.55 + Math.abs(ph.I) * 0.14) / (0.6 + rc * 0.18);
            for (let k = 0; k < nDots; k++) {
              const a = dir * state.clock * speed + (k * 2 * Math.PI) / nDots;
              const px = fcx + Math.cos(a) * rad;
              const py = fcy + Math.sin(a) * rad;
              ctx.globalAlpha = 0.85;
              ctx.beginPath(); ctx.arc(px, py, 2.7, 0, Math.PI * 2);
              ctx.fillStyle = th.blueCol; ctx.fill();
            }
          }
        });
        ctx.restore();

        // Przekrój przewodu
        ctx.save();
        ctx.beginPath(); ctx.arc(fcx, fcy, 15, 0, Math.PI * 2);
        ctx.fillStyle = th.plateBg; ctx.fill();
        ctx.lineWidth = 2.4; ctx.strokeStyle = ph.I === 0 ? th.inkSubtle : th.heatCol; ctx.stroke();
        if (ph.I > 0) {
          ctx.beginPath(); ctx.arc(fcx, fcy, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = th.heatCol; ctx.fill();
        } else if (ph.I < 0) {
          ctx.strokeStyle = th.heatCol; ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(fcx - 7, fcy - 7); ctx.lineTo(fcx + 7, fcy + 7);
          ctx.moveTo(fcx + 7, fcy - 7); ctx.lineTo(fcx - 7, fcy + 7);
          ctx.stroke();
        } else {
          ctx.fillStyle = th.inkSubtle; ctx.font = "bold 11px monospace";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("0", fcx, fcy + 0.5);
        }
        ctx.restore();

        // Kompas na odległości r w prawo od przewodu
        const probeR = Math.max(28, ph.rCm * rScale);
        const compX = fcx + probeR;
        const compY = fcy;
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = th.inkMuted;
        ctx.beginPath(); ctx.moveTo(fcx + 15, fcy); ctx.lineTo(compX - 18, fcy); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Dla I > 0 (⊙), po prawej B idzie W GÓRĘ (-PI/2 w Canvas); dla I < 0 (⊗) W DÓŁ (+PI/2)
        const needleAngle = ph.I > 0 ? -Math.PI / 2 : (ph.I < 0 ? Math.PI / 2 : 0);
        drawCompass(ctx, compX, compY, needleAngle, 16, ph.I !== 0, th);
        drawHaloText(ctx, `r = ${fmtHalfUp(ph.rCm, 1)} cm`, compX, compY + 29, th.inkMain, th.surfaceBg, "10px monospace", "center");

        // Wektor B obok kompasu
        if (ph.I !== 0) {
          const bDir = ph.I > 0 ? -1 : 1;
          drawArrow(ctx, compX, compY + bDir * 20, compX, compY + bDir * 52, th.heatCol, 2.5);
          drawHaloText(ctx, "B", compX + 10, compY + bDir * 44, th.heatCol, th.surfaceBg, "italic bold 12px Georgia,serif", "left");
        }

        // Wykres B(r) po prawej
        const gx = plotBox.x + 48;
        const gy = plotBox.y + 28;
        const gw = Math.max(100, plotBox.w - 64);
        const gh = Math.max(92, plotBox.h - 70);
        const bMax = Math.max(100, Math.abs(ph.I) * 20);
        const X = (rr) => gx + (rr / 10) * gw;
        const Y = (bu) => gy + gh - Math.min(1, bu / bMax) * gh;

        ctx.save();
        ctx.fillStyle = th.plateBg;
        drawRoundedRect(ctx, gx, gy, gw, gh, 4);
        ctx.fill();
        ctx.strokeStyle = th.blueCol;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        let started = false;
        for (let k = 0; k <= 60; k++) {
          const rr = 1 + (9 * k) / 60;
          const bu = (MU_0 * Math.abs(ph.I)) / (2 * Math.PI * (rr / 100)) * 1e6;
          if (bu <= bMax * 1.02) {
            if (!started) { ctx.moveTo(X(rr), Y(bu)); started = true; }
            else ctx.lineTo(X(rr), Y(bu));
          }
        }
        if (started) ctx.stroke();

        const mx = X(ph.rCm), my = Y(ph.uT);
        ctx.beginPath(); ctx.arc(mx, my, 5, 0, Math.PI * 2);
        ctx.fillStyle = th.surfaceBg; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = th.heatCol; ctx.stroke();

        ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
        ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace";
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.fillText(String(Math.round(bMax)), gx - 5, gy + 2);
        ctx.fillText("0", gx - 5, gy + gh);
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        [0, 2, 4, 6, 8, 10].forEach((rr) => ctx.fillText(String(rr), X(rr), gy + gh + 5));
        drawHaloText(ctx, "B [μT]", gx + 2, gy - 11, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "left");
        drawHaloText(ctx, "B(r) ∝ 1/r", gx + gw, gy - 11, th.blueCol, th.surfaceBg, "600 10.5px sans-serif", "right");
        drawHaloText(ctx, "r [cm]", gx + gw / 2, gy + gh + 20, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "center", "top");
        ctx.restore();
      } else {
        // ── ZWOJNICA ──
        const coilW = Math.min(230, fieldBox.w * (0.38 + 0.34 * (ph.lCm / 25)));
        const coilH = Math.min(110, fieldBox.h * 0.44);
        const cx0 = fcx - coilW / 2;
        const cy0 = fcy - coilH / 2;

        // Rdzeń / wnętrze zwojnicy
        ctx.save();
        ctx.fillStyle = th.plateBg;
        drawRoundedRect(ctx, cx0, cy0, coilW, coilH, 6);
        ctx.fill();

        // Linie jednorodnego pola wewnątrz zwojnicy
        const nLines = 5;
        const dir = ph.I >= 0 ? 1 : -1;
        if (ph.I !== 0) {
          for (let j = 0; j < nLines; j++) {
            const ly = cy0 + ((j + 0.5) / nLines) * coilH;
            ctx.strokeStyle = th.blueCol;
            ctx.globalAlpha = 0.25 + 0.55 * (Math.abs(ph.I) / 10);
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(cx0 - 38, ly);
            ctx.lineTo(cx0 + coilW + 38, ly);
            ctx.stroke();

            // Animowane punkty kierunkowe
            const u = ((state.clock * (0.4 + Math.abs(ph.I) * 0.08) + j * 0.21) % 1);
            const px = dir > 0 ? cx0 - 34 + u * (coilW + 68) : cx0 + coilW + 34 - u * (coilW + 68);
            ctx.globalAlpha = 0.9;
            ctx.beginPath(); ctx.arc(px, ly, 2.7, 0, Math.PI * 2);
            ctx.fillStyle = th.blueCol; ctx.fill();
          }
          ctx.globalAlpha = 1;
        }

        // Przekroje uzwojenia na górze i dole
        const visTurns = Math.max(5, Math.min(14, Math.round(ph.N / 35)));
        for (let t = 0; t < visTurns; t++) {
          const tx = cx0 + ((t + 0.5) / visTurns) * coilW;
          // Górne druty: dla I > 0 -> ⊗ (pole w prawo wg reguły prawej dłoni)
          // Dolne druty: dla I > 0 -> ⊙
          [
            [cy0, ph.I < 0],
            [cy0 + coilH, ph.I > 0]
          ].forEach(([ty, isDot]) => {
            ctx.beginPath(); ctx.arc(tx, ty, 6.2, 0, Math.PI * 2);
            ctx.fillStyle = th.surfaceBg; ctx.fill();
            ctx.lineWidth = 1.6; ctx.strokeStyle = th.goldCol; ctx.stroke();
            if (ph.I !== 0) {
              if (isDot) {
                ctx.beginPath(); ctx.arc(tx, ty, 2.2, 0, Math.PI * 2);
                ctx.fillStyle = th.heatCol; ctx.fill();
              } else {
                ctx.strokeStyle = th.heatCol; ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(tx - 2.6, ty - 2.6); ctx.lineTo(tx + 2.6, ty + 2.6);
                ctx.moveTo(tx + 2.6, ty - 2.6); ctx.lineTo(tx - 2.6, ty + 2.6);
                ctx.stroke();
              }
            }
          });
        }

        // Bieguny N i S
        if (ph.I !== 0) {
          drawHaloText(ctx, ph.I > 0 ? "S" : "N", cx0 - 16, cy0 - 12, ph.I > 0 ? th.blueCol : th.heatCol, th.surfaceBg, "bold 14px Georgia,serif", "center");
          drawHaloText(ctx, ph.I > 0 ? "N" : "S", cx0 + coilW + 16, cy0 - 12, ph.I > 0 ? th.heatCol : th.blueCol, th.surfaceBg, "bold 14px Georgia,serif", "center");
        }
        drawHaloText(ctx, `N = ${ph.N} · l = ${ph.lCm} cm`, fcx, cy0 + coilH + 24, th.inkMuted, th.surfaceBg, "10.5px monospace", "center");
        ctx.restore();

        // Kompas na osi zwojnicy
        drawCompass(ctx, fcx, fcy, ph.I > 0 ? 0 : (ph.I < 0 ? Math.PI : 0), 18, ph.I !== 0, th);

        // Mini-wykres B(I) po prawej
        const gx = plotBox.x + 48;
        const gy = plotBox.y + 28;
        const gw = Math.max(100, plotBox.w - 64);
        const gh = Math.max(92, plotBox.h - 70);
        const b10 = MU_0 * ph.nDens * 10 * 1e3; // mT przy 10 A
        const X = (ii) => gx + ((ii + 10) / 20) * gw;
        const Y = (bm) => gy + gh - (bm / b10) * gh;

        ctx.save();
        ctx.fillStyle = th.plateBg;
        drawRoundedRect(ctx, gx, gy, gw, gh, 4);
        ctx.fill();
        ctx.strokeStyle = th.lineSep;
        ctx.beginPath(); ctx.moveTo(X(0), gy); ctx.lineTo(X(0), gy + gh); ctx.stroke();

        ctx.strokeStyle = th.blueCol;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(X(-10), Y(b10));
        ctx.lineTo(X(0), Y(0));
        ctx.lineTo(X(10), Y(b10));
        ctx.stroke();

        ctx.beginPath(); ctx.arc(X(ph.I), Y(ph.mT), 5, 0, Math.PI * 2);
        ctx.fillStyle = th.surfaceBg; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = th.heatCol; ctx.stroke();

        ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
        ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace";
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.fillText(fmtHalfUp(b10, 1), gx - 5, gy + 2);
        ctx.fillText("0", gx - 5, gy + gh);
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        [-10, 0, 10].forEach((ii) => ctx.fillText(String(ii), X(ii), gy + gh + 5));
        drawHaloText(ctx, "B [mT]", gx + 2, gy - 11, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "left");
        drawHaloText(ctx, "B(I) ∝ |I|", gx + gw, gy - 11, th.blueCol, th.surfaceBg, "600 10.5px sans-serif", "right");
        drawHaloText(ctx, "I [A]", gx + gw / 2, gy + gh + 20, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "center", "top");
        ctx.restore();
      }
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.viewMode === "anim" && state.playing) {
        state.clock += dt;
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    srcBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.src = btn.dataset.src;
        draw();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const pr = btn.dataset.preset;
        if (pr === "w2") { state.src = "wire"; iInput.value = "5"; rInput.value = "2"; }
        else if (pr === "w4") { state.src = "wire"; iInput.value = "5"; rInput.value = "4"; }
        else if (pr === "wrev") { state.src = "wire"; iInput.value = "-5"; rInput.value = "2"; }
        else if (pr === "coilref") { state.src = "coil"; nInput.value = "200"; lInput.value = "10"; iInput.value = "2"; }
        else if (pr === "zero") { iInput.value = "0"; }
        draw();
      });
    });

    [iInput, rInput, nInput, lInput].forEach((inp) => inp.addEventListener("input", draw));

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); iInput.value = String(Math.min(10, Number(iInput.value) + 1)); draw(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); iInput.value = String(Math.max(-10, Number(iInput.value) - 1)); draw(); }
    });

    bindModeControls(
      root,
      state,
      () => draw(),
      () => {
        state.viewMode = "anim";
        state.playing = true;
        state.src = "wire";
        iInput.value = "5";
        rInput.value = "2";
        nInput.value = "200";
        lInput.value = "10";
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);

    return {
      stop: () => {
        stopped = true;
        cancelAnimationFrame(rafId);
        observer.disconnect();
      },
      redraw: draw
    };
  }

  /* ===================================================================
     6. FJ02 — Przemiany jądrowe (α, β⁻, γ) i krzywa energii wiązania
     =================================================================== */
  function mountNuclearDecayChainSim(root) {
    const SYMBOLS = [
      "n", "H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne",
      "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca",
      "Sc", "Ti", "V", "Cr", "Mn", "Fe", "Co", "Ni", "Cu", "Zn",
      "Ga", "Ge", "As", "Se", "Br", "Kr", "Rb", "Sr", "Y", "Zr",
      "Nb", "Mo", "Tc", "Ru", "Rh", "Pd", "Ag", "Cd", "In", "Sn",
      "Sb", "Te", "I", "Xe", "Cs", "Ba", "La", "Ce", "Pr", "Nd",
      "Pm", "Sm", "Eu", "Gd", "Tb", "Dy", "Ho", "Er", "Tm", "Yb",
      "Lu", "Hf", "Ta", "W", "Re", "Os", "Ir", "Pt", "Au", "Hg",
      "Tl", "Pb", "Bi", "Po", "At", "Rn", "Fr", "Ra", "Ac", "Th",
      "Pa", "U", "Np", "Pu", "Am", "Cm", "Bk", "Cf", "Es", "Fm"
    ];

    // Punkty krzywej energii wiązania na nukleon (AME2020, MeV/nukleon)
    const AME_CURVE = [
      [2, 1.112], [3, 2.827], [4, 7.074], [6, 5.332], [7, 5.606], [9, 6.463],
      [12, 7.680], [14, 7.520], [16, 7.976], [20, 8.032], [24, 8.261],
      [28, 8.448], [32, 8.493], [40, 8.551], [48, 8.723], [52, 8.776],
      [56, 8.790], [60, 8.747], [62, 8.795], [64, 8.736], [78, 8.718],
      [90, 8.710], [108, 8.567], [120, 8.505], [138, 8.393], [150, 8.262],
      [181, 8.023], [197, 7.916], [208, 7.867], [210, 7.834], [222, 7.694],
      [226, 7.662], [230, 7.631], [234, 7.600], [238, 7.570]
    ];

    function interpEw(A) {
      if (A <= AME_CURVE[0][0]) return AME_CURVE[0][1];
      if (A >= AME_CURVE[AME_CURVE.length - 1][0]) return AME_CURVE[AME_CURVE.length - 1][1];
      for (let i = 0; i < AME_CURVE.length - 1; i++) {
        const [a0, e0] = AME_CURVE[i];
        const [a1, e1] = AME_CURVE[i + 1];
        if (A >= a0 && A <= a1) {
          return e0 + ((e1 - e0) * (A - a0)) / (a1 - a0);
        }
      }
      return 7.5;
    }

    const STARTS = {
      U238: { A: 238, Z: 92, excited: false, defaultDecay: "alpha", label: "²³⁸₉₂U (α)" },
      Ra226: { A: 226, Z: 88, excited: false, defaultDecay: "alpha", label: "²²⁶₈₈Ra (α)" },
      C14: { A: 14, Z: 6, excited: false, defaultDecay: "beta", label: "¹⁴₆C (β⁻)" },
      Co60: { A: 60, Z: 27, excited: true, defaultDecay: "gamma", label: "⁶⁰₂₇Co* (γ)" }
    };

    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja FJ02 · Fizyka jądrowa i bilans nukleonów</p>
            <h3 class="sim-title">Przemiany jądrowe (α, β⁻, γ) i krzywa energii wiązania</h3>
          </div>
          <div class="sim-head-actions">
            <div class="sim-mode-switch" role="group" aria-label="Tryb wizualizacji">
              <button type="button" data-view="anim" aria-pressed="true">Animacja</button>
              <button type="button" data-view="static" aria-pressed="false">Statyczna</button>
            </div>
            <button type="button" class="quiet sim-play" data-action="play">Pauza</button>
            <button type="button" class="quiet sim-play" data-reset>Od początku</button>
          </div>
        </div>
        <div class="sim-presets" role="group" aria-label="Jądro startowe" style="margin-bottom:6px;">
          <button type="button" class="sim-preset" data-start="U238" aria-pressed="true">²³⁸₉₂U (α)</button>
          <button type="button" class="sim-preset" data-start="Ra226" aria-pressed="false">²²⁶₈₈Ra (α)</button>
          <button type="button" class="sim-preset" data-start="C14" aria-pressed="false">¹⁴₆C (β⁻)</button>
          <button type="button" class="sim-preset" data-start="Co60" aria-pressed="false">⁶⁰₂₇Co* (γ)</button>
        </div>
        <div class="sim-presets" role="group" aria-label="Wykonaj przemianę" style="margin-bottom:8px;">
          <button type="button" class="sim-preset" data-decay="alpha">α (A−4, Z−2)</button>
          <button type="button" class="sim-preset" data-decay="beta">β⁻ (A, Z+1)</button>
          <button type="button" class="sim-preset" data-decay="gamma">γ (A, Z)</button>
          <button type="button" class="sim-preset" data-chain-reset>Reset łańcucha</button>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Animacja rozpadu jądra, fragment tablicy nuklidów (N, Z) oraz krzywa energii wiązania na nukleon AME2020"></canvas>
        </div>
        <div class="sim-telemetry">
          <div><span>Równanie przemiany</span><strong class="mono" data-result="eq"></strong></div>
          <div><span>Jądro pochodne</span><strong class="mono" data-result="daughter"></strong></div>
          <div><span>Bilans <i>A</i></span><strong class="mono" data-result="balA"></strong></div>
          <div><span>Bilans <i>Z</i></span><strong class="mono" data-result="balZ"></strong></div>
          <div><span><i>E</i><sub>w</sub>/<i>A</i> (AME2020)</span><strong class="mono" data-result="ew"></strong></div>
        </div>
        <p class="sim-hint">W każdej przemianie jądrowej zachowane są liczba nukleonów (Σ<i>A</i><sub>L</sub> = Σ<i>A</i><sub>P</sub>) i ładunek elektryczny (Σ<i>Z</i><sub>L</sub> = Σ<i>Z</i><sub>P</sub>). Maksimum krzywej energii wiązania wypada przy ⁵⁶Fe (8,79 MeV/nukl.) i ⁶²Ni (8,80 MeV/nukl.).</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const startBtns = [...root.querySelectorAll("[data-start]")];
    const decayBtns = [...root.querySelectorAll("[data-decay]")];
    const chainResetBtn = root.querySelector("[data-chain-reset]");
    const outEq = root.querySelector('[data-result="eq"]');
    const outDaughter = root.querySelector('[data-result="daughter"]');
    const outBalA = root.querySelector('[data-result="balA"]');
    const outBalZ = root.querySelector('[data-result="balZ"]');
    const outEw = root.querySelector('[data-result="ew"]');

    const state = {
      viewMode: "anim",
      playing: true,
      startKey: "U238",
      parent: { A: 238, Z: 92, excited: false },
      decay: "alpha",
      daughter: { A: 234, Z: 90, excited: false },
      phase: 0.35
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function nuclideStr(n) {
      const sym = SYMBOLS[n.Z] || `?`;
      return `${toSup(n.A)}${toSub(n.Z)}${sym}${n.excited ? "*" : ""}`;
    }

    function applyDecay(parent, type) {
      if (type === "alpha") return { A: parent.A - 4, Z: parent.Z - 2, excited: false };
      if (type === "beta") return { A: parent.A, Z: parent.Z + 1, excited: false };
      return { A: parent.A, Z: parent.Z, excited: false };
    }

    function selectStart(key) {
      const st = STARTS[key];
      state.startKey = key;
      state.parent = { A: st.A, Z: st.Z, excited: st.excited };
      state.decay = st.defaultDecay;
      state.daughter = applyDecay(state.parent, state.decay);
      state.phase = 0.0;
    }

    function stepDecay(type) {
      // Jeśli bieżący rodzic to wynik poprzedniej przemiany, idziemy dalej w łańcuchu
      if (type === "alpha" && (state.daughter.A < 5 || state.daughter.Z < 2)) return;
      if (type === "beta" && (state.daughter.A - state.daughter.Z < 1 || state.daughter.Z >= 99)) return;
      state.parent = { ...state.daughter, excited: type === "gamma" };
      state.decay = type;
      state.daughter = applyDecay(state.parent, type);
      state.phase = 0.0;
    }

    function syncUI() {
      const pStr = nuclideStr(state.parent);
      const dStr = nuclideStr(state.daughter);
      let prodA = 0, prodZ = 0, emitStr = "";
      if (state.decay === "alpha") {
        prodA = 4; prodZ = 2; emitStr = "⁴₂He";
      } else if (state.decay === "beta") {
        prodA = 0; prodZ = -1; emitStr = "⁰₋₁e + ν̄ₑ";
      } else {
        prodA = 0; prodZ = 0; emitStr = "γ";
      }
      outEq.textContent = `${pStr} → ${dStr} + ${emitStr}`;
      outDaughter.textContent = dStr;
      outBalA.textContent = `${state.parent.A} = ${state.daughter.A} + ${prodA} ✓`;
      outBalZ.textContent = `${state.parent.Z} = ${state.daughter.Z}${prodZ < 0 ? " − 1" : (prodZ > 0 ? " + " + prodZ : " + 0")} ✓`;
      outEw.textContent = `${fmtHalfUp(interpEw(state.parent.A), 2)} → ${fmtHalfUp(interpEw(state.daughter.A), 2)}`;

      startBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.start === state.startKey)));
      decayBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.decay === state.decay)));
    }

    function drawNucleusCluster(ctx, cx, cy, rad, colP, colN, count = 14) {
      for (let i = 0; i < count; i++) {
        const ang = i * 2.39996;
        const rr = Math.sqrt(i / count) * rad * 0.78;
        const px = cx + Math.cos(ang) * rr;
        const py = cy + Math.sin(ang) * rr;
        ctx.beginPath();
        ctx.arc(px, py, rad * 0.24, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? colP : colN;
        ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.22)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    function draw() {
      const th = courseTheme();
      syncUI();

      const compact = (canvas.getBoundingClientRect().width || 600) < 540;
      const cssH = compact ? 470 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      const leftBox = compact
        ? { x: 12, y: 10, w: w - 24, h: 230 }
        : { x: 12, y: 10, w: Math.round(w * 0.45), h: h - 20 };
      const plotBox = compact
        ? { x: 12, y: 254, w: w - 24, h: h - 266 }
        : { x: leftBox.x + leftBox.w + 18, y: 10, w: w - leftBox.w - 42, h: h - 20 };

      // ── 1A. ANIMACJA ROZPADU JĄDRA ──
      const nucY = leftBox.y + 58;
      const nucX = leftBox.x + Math.round(leftBox.w * 0.30);
      const t = state.viewMode === "anim" ? state.phase : 0.65;
      const emitDist = t * Math.min(130, leftBox.w * 0.56);

      ctx.save();
      drawNucleusCluster(ctx, nucX, nucY, 24, th.heatCol, th.blueCol, 16);
      drawHaloText(ctx, nuclideStr(state.daughter), nucX, nucY + 40, th.inkMain, th.surfaceBg, "bold 11.5px monospace", "center");

      const ex = nucX + 26 + emitDist;
      const ey = nucY - 6;
      if (state.decay === "alpha") {
        drawArrow(ctx, nucX + 26, ey, ex - 10, ey, th.goldCol, 1.8, [4, 3]);
        drawNucleusCluster(ctx, ex, ey, 11, th.heatCol, th.blueCol, 4);
        drawHaloText(ctx, "⁴₂He (α)", ex, ey - 17, th.goldCol, th.surfaceBg, "bold 10.5px monospace", "center");
      } else if (state.decay === "beta") {
        drawArrow(ctx, nucX + 26, ey, ex - 8, ey, th.blueCol, 1.6, [3, 3]);
        ctx.beginPath(); ctx.arc(ex, ey, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = th.blueCol; ctx.fill();
        drawHaloText(ctx, "e⁻ (β⁻)", ex, ey - 13, th.blueCol, th.surfaceBg, "bold 10.5px monospace", "center");
        // Antyneutrino faliste
        ctx.strokeStyle = th.inkMuted; ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let i = 0; i <= 18; i++) {
          const sx = nucX + 24 + (emitDist * i) / 18;
          const sy = ey + 18 + Math.sin(i * 1.1) * 4;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        drawHaloText(ctx, "ν̄ₑ", ex, ey + 32, th.inkMuted, th.surfaceBg, "10.5px monospace", "center");
      } else {
        // Foton gamma
        ctx.strokeStyle = th.greenCol; ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i <= 32; i++) {
          const sx = nucX + 24 + (emitDist * i) / 32;
          const sy = ey + Math.sin(i * 0.9) * 6;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        drawHaloText(ctx, "foton γ", ex, ey - 14, th.greenCol, th.surfaceBg, "bold 10.5px monospace", "center");
      }
      ctx.restore();

      // ── 1B. FRAGMENT TABLICY NUKLIDÓW (N, Z) ──
      const mapY = leftBox.y + 114;
      const mapH = leftBox.h - 122;
      const cell = Math.min(26, Math.floor((leftBox.w - 46) / 5), Math.floor((mapH - 22) / 4));
      const N0 = state.parent.A - state.parent.Z;
      const Z0 = state.parent.Z;
      const gridW = cell * 5;
      const gridH = cell * 4;
      const gx0 = leftBox.x + (leftBox.w - gridW) / 2 + 8;
      const gy0 = mapY + 8;

      const minN = N0 - 3;
      const maxZ = Z0 + 1;

      ctx.save();
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 5; col++) {
          const nVal = minN + col;
          const zVal = maxZ - row;
          const cxCell = gx0 + col * cell;
          const cyCell = gy0 + row * cell;
          const isP = nVal === N0 && zVal === Z0;
          const isD = nVal === (state.daughter.A - state.daughter.Z) && zVal === state.daughter.Z;
          ctx.fillStyle = isP ? th.heatSoft : (isD ? th.greenSoft : th.plateBg);
          ctx.fillRect(cxCell, cyCell, cell - 1, cell - 1);
          ctx.strokeStyle = isP ? th.heatCol : (isD ? th.greenCol : th.lineSep);
          ctx.lineWidth = isP || isD ? 1.8 : 0.8;
          ctx.strokeRect(cxCell, cyCell, cell - 1, cell - 1);
          if (isP || isD) {
            ctx.fillStyle = isP ? th.heatCol : th.greenCol;
            ctx.font = "bold 9px monospace";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText(isP ? "P" : "D", cxCell + cell / 2, cyCell + cell / 2);
          }
        }
      }
      // Strzałka wektora przemiany w (N, Z)
      const pCx = gx0 + (N0 - minN + 0.5) * cell;
      const pCy = gy0 + (maxZ - Z0 + 0.5) * cell;
      const dCx = gx0 + (state.daughter.A - state.daughter.Z - minN + 0.5) * cell;
      const dCy = gy0 + (maxZ - state.daughter.Z + 0.5) * cell;
      if (pCx !== dCx || pCy !== dCy) {
        drawArrow(ctx, pCx, pCy, dCx, dCy, th.inkMain, 2.0);
      }
      ctx.fillStyle = th.inkMuted; ctx.font = "9.5px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText(`Z=${Z0}`, gx0 - 4, pCy);
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText(`N=${N0} (oś N →)`, gx0 + gridW / 2, gy0 + gridH + 4);
      ctx.restore();

      // ── 2. KRZYWA ENERGII WIĄZANIA E_w / A (AME2020) ──
      const bx = plotBox.x + 48;
      const by = plotBox.y + 26;
      const bw = Math.max(115, plotBox.w - 64);
      const bh = Math.max(106, plotBox.h - 68);
      const X = (aa) => bx + (aa / 245) * bw;
      const Y = (ee) => by + bh - (ee / 9.6) * bh;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, bx, by, bw, bh, 4);
      ctx.fill();
      ctx.strokeStyle = th.gridCol;
      ctx.lineWidth = 1;
      for (let j = 0; j <= 4; j++) {
        const py = by + (bh * j) / 4;
        ctx.beginPath(); ctx.moveTo(bx, py); ctx.lineTo(bx + bw, py); ctx.stroke();
      }

      // Krzywa AME2020
      ctx.strokeStyle = th.blueCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      AME_CURVE.forEach(([aVal, eVal], i) => {
        if (i === 0) ctx.moveTo(X(aVal), Y(eVal));
        else ctx.lineTo(X(aVal), Y(eVal));
      });
      ctx.stroke();

      // Maksimum Fe-56 / Ni-62
      ctx.beginPath(); ctx.arc(X(56), Y(8.79), 3.6, 0, Math.PI * 2);
      ctx.fillStyle = th.goldCol; ctx.fill();
      drawHaloText(ctx, "⁵⁶Fe / ⁶²Ni", X(62), Y(8.85) - 9, th.goldCol, th.surfaceBg, "bold 9.5px monospace", "center");

      // Pozycja rodzica i potomka
      const eP = interpEw(state.parent.A);
      const eD = interpEw(state.daughter.A);
      ctx.beginPath(); ctx.arc(X(state.parent.A), Y(eP), 5.5, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = th.heatCol; ctx.stroke();

      ctx.beginPath(); ctx.arc(X(state.daughter.A), Y(eD), 4.5, 0, Math.PI * 2);
      ctx.fillStyle = th.greenCol; ctx.fill();

      drawHaloText(ctx, nuclideStr(state.parent), Math.min(bx + bw - 22, X(state.parent.A)), Y(eP) + 17, th.heatCol, th.surfaceBg, "bold 10px monospace", "center");

      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.stroke();

      ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      [0, 3, 6, 9].forEach((ee) => ctx.fillText(String(ee), bx - 6, Y(ee)));
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [0, 50, 100, 150, 200, 240].forEach((aa) => ctx.fillText(String(aa), X(aa), by + bh + 5));
      drawHaloSubText(ctx, "E", "w", bx + 2, by - 12, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "8.5px sans-serif", "left", "middle");
      drawHaloText(ctx, "/A [MeV]", bx + 18, by - 8, th.inkMain, th.surfaceBg, "italic 10.5px Georgia,serif", "left");
      drawHaloText(ctx, "AME2020", bx + bw, by - 10, th.blueCol, th.surfaceBg, "600 10px sans-serif", "right");
      drawHaloText(ctx, "Liczba masowa A", bx + bw / 2, by + bh + 20, th.inkMain, th.surfaceBg, "italic 10.5px Georgia,serif", "center", "top");
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.viewMode === "anim" && state.playing) {
        state.phase = (state.phase + dt * 0.48) % 1;
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    startBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        selectStart(btn.dataset.start);
        draw();
      });
    });

    decayBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        stepDecay(btn.dataset.decay);
        draw();
      });
    });

    chainResetBtn.addEventListener("click", () => {
      selectStart(state.startKey);
      draw();
    });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "a" || e.key === "A") { stepDecay("alpha"); draw(); }
      else if (e.key === "b" || e.key === "B") { stepDecay("beta"); draw(); }
      else if (e.key === "g" || e.key === "G") { stepDecay("gamma"); draw(); }
    });

    bindModeControls(
      root,
      state,
      () => draw(),
      () => {
        state.viewMode = "anim";
        state.playing = true;
        selectStart("U238");
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);

    return {
      stop: () => {
        stopped = true;
        cancelAnimationFrame(rafId);
        observer.disconnect();
      },
      redraw: draw
    };
  }

  window.FizCourseSims4 = {
    mountGasLawsSim,
    mountOscillatorEnergySim,
    mountCoulombFieldSim,
    mountWireResistanceSim,
    mountMagSourcesSim,
    mountNuclearDecayChainSim
  };
})();
