/* =====================================================================
   fizLOGOS — Moduł symulacji kursowych (Partia 3: M5, G1, FO01, P1, FJ04)
   100% offline Canvas, estetyka Ciechanowski / Quanta, motywy:
   monografia / laboratorium / antracyt, obsługa klawiatury, dotyku
   oraz trybu Animacja | Statyczna.
   ===================================================================== */
(function () {
  "use strict";

  const G_ACCEL = 9.81;
  const EARTH_R = 6371e3;       // m
  const EARTH_GM = 3.986e14;    // m^3/s^2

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
      lineSep: isDark ? "rgba(255,255,255,0.15)" : p.borderStrong,
      gridCol: isDark ? "rgba(255,255,255,0.07)" : "rgba(23,22,20,0.06)"
    };
  }

  function fmtHalfUp(val, dec = 2) {
    const factor = Math.pow(10, dec);
    const rounded = Math.round((Math.abs(val) + 1e-9) * factor) / factor;
    const signed = val < 0 && rounded > 0 ? -rounded : rounded;
    return fmtPl(signed, dec);
  }

  function fmtSigned(val, dec = 2) {
    const factor = Math.pow(10, dec);
    const rounded = Math.round((Math.abs(val) + 1e-9) * factor) / factor;
    if (rounded === 0) return fmtPl(0, dec);
    return (val < 0 ? "−" : "+") + fmtPl(rounded, dec);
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

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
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

  /* ===================================================================
     1. M5 — Ciśnienie hydrostatyczne i siła wyporu (prawo Archimedesa)
     =================================================================== */
  function mountBuoyancySim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja M5 · Hydrostatyka i prawo Archimedesa</p>
            <h3 class="sim-title">Ciśnienie hydrostatyczne i siła wyporu</h3>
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
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Naczynie z cieczą, podziałka głębokości, zanurzony klocek z wektorami ciężaru, siły wyporu i reakcji dna oraz pasek zanurzenia"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Gęstość ciała <i>ρ</i><sub>c</sub> <b class="mono" data-value="rhoB" aria-hidden="true"></b></span>
            <input type="range" min="200" max="3000" step="10" value="600" data-param="rhoB">
          </label>
          <label class="sim-range-wrap">
            <span>Gęstość cieczy <i>ρ</i><sub>cieczy</sub> <b class="mono" data-value="rhoL" aria-hidden="true"></b></span>
            <input type="range" min="700" max="1400" step="10" value="1000" data-param="rhoL">
          </label>
          <label class="sim-range-wrap">
            <span>Objętość ciała <i>V</i> <b class="mono" data-value="vol" aria-hidden="true"></b></span>
            <input type="range" min="0.5" max="5.0" step="0.1" value="2.0" data-param="vol">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Przypadki kontrolne">
          <button type="button" class="sim-preset" data-preset="wood" aria-pressed="true">Drewno 600 / woda</button>
          <button type="button" class="sim-preset" data-preset="ice" aria-pressed="false">Lód 920 / woda</button>
          <button type="button" class="sim-preset" data-preset="steel" aria-pressed="false">Stal 2000 / woda</button>
          <button type="button" class="sim-preset" data-preset="salt" aria-pressed="false">Słona woda 1030</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Zanurzenie</span><strong class="mono" data-result="sub"></strong></div>
          <div><span>Ciężar <i>F</i><sub>g</sub></span><strong class="mono" data-result="fg"></strong></div>
          <div><span>Siła wyporu <i>F</i><sub>w</sub></span><strong class="mono" data-result="fw"></strong></div>
          <div><span>Reakcja dna <i>N</i></span><strong class="mono" data-result="n"></strong></div>
          <div><span>Stan ciała</span><strong data-result="state"></strong></div>
        </div>
        <p class="sim-hint">Przy <i>g</i> = 9,81 m/s²: <i>F</i><sub>g</sub> = <i>ρ</i><sub>c</sub><i>Vg</i>, <i>F</i><sub>w</sub> = <i>ρ</i><sub>cieczy</sub><i>V</i><sub>zan</sub><i>g</i>, reakcja dna <i>N</i> = max(0, <i>F</i><sub>g</sub> − <i>F</i><sub>w</sub>). Przeciągnij klocek w pionie lub użyj suwaków, aby sprawdzić równowagę sił.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const rhoBInput = root.querySelector('[data-param="rhoB"]');
    const rhoLInput = root.querySelector('[data-param="rhoL"]');
    const volInput = root.querySelector('[data-param="vol"]');
    const rhoBOut = root.querySelector('[data-value="rhoB"]');
    const rhoLOut = root.querySelector('[data-value="rhoL"]');
    const volOut = root.querySelector('[data-value="vol"]');
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outSub = root.querySelector('[data-result="sub"]');
    const outFg = root.querySelector('[data-result="fg"]');
    const outFw = root.querySelector('[data-result="fw"]');
    const outN = root.querySelector('[data-result="n"]');
    const outState = root.querySelector('[data-result="state"]');

    const PRESETS = {
      wood: { rhoB: 600, rhoL: 1000, vol: 2.0 },
      ice: { rhoB: 920, rhoL: 1000, vol: 2.0 },
      steel: { rhoB: 2000, rhoL: 1000, vol: 2.0 },
      salt: { rhoB: 1030, rhoL: 1030, vol: 2.0 }
    };

    const state = {
      viewMode: "anim",
      playing: true,
      clock: 0,
      blockOffset: 0,   // przesunięcie pionowe względem położenia równowagi (px w skali naczynia)
      blockVel: 0,
      dragging: false,
      dragStartY: 0,
      dragBaseOffset: 0
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;
    let lastGeom = null;

    function computePhysics() {
      const rhoB = Number(rhoBInput.value);
      const rhoL = Number(rhoLInput.value);
      const volDm3 = Number(volInput.value);
      const volM3 = volDm3 / 1000;
      const ratio = rhoB / rhoL;
      const subFrac = Math.min(1, ratio);
      const subPct = subFrac * 100;
      const vSub = volM3 * subFrac;
      const Fg = rhoB * volM3 * G_ACCEL;
      const Fw = rhoL * vSub * G_ACCEL;
      const N = Math.max(0, Fg - Fw);
      let kind = "float";
      let statusLabel = "pływa częściowo";
      if (Math.abs(rhoB - rhoL) < 1e-6) {
        kind = "neutral";
        statusLabel = "zawieszone w cieczy";
      } else if (rhoB > rhoL) {
        kind = "sink";
        statusLabel = "tonie (spoczywa na dnie)";
      }
      const pBottom = rhoL * G_ACCEL * 1.0; // Pa na głębokości 1,0 m
      return { rhoB, rhoL, volDm3, volM3, ratio, subFrac, subPct, vSub, Fg, Fw, N, kind, statusLabel, pBottom };
    }

    function syncUI(ph) {
      rhoBOut.textContent = `${ph.rhoB} kg/m³`;
      rhoLOut.textContent = `${ph.rhoL} kg/m³`;
      volOut.textContent = `${fmtHalfUp(ph.volDm3, 1)} dm³`;
      outSub.textContent = `${fmtHalfUp(ph.subPct, 0)}%`;
      outFg.textContent = `${fmtHalfUp(ph.Fg, 2)} N`;
      outFw.textContent = `${fmtHalfUp(ph.Fw, 2)} N`;
      outN.textContent = `${fmtHalfUp(ph.N, 2)} N`;
      outState.textContent = ph.statusLabel;

      presetBtns.forEach((b) => {
        const pr = PRESETS[b.dataset.preset];
        const match = pr && pr.rhoB === ph.rhoB && pr.rhoL === ph.rhoL;
        b.setAttribute("aria-pressed", String(Boolean(match)));
      });
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 600) < 520;
      const cssH = compact ? 310 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      // Układ: naczynie po lewej, pasek zanurzenia + porównanie sił po prawej
      const padL = compact ? 52 : 70;
      const rightPanelW = compact ? 116 : 196;
      const tankW = Math.max(130, Math.min(280, w - padL - rightPanelW - 36));
      const tankX = padL + Math.max(0, (w - padL - rightPanelW - 26 - tankW) * 0.42);
      const tankTop = 34;
      const tankBot = h - 38;
      const tankH = tankBot - tankTop;
      const surfaceY = tankTop + Math.round(tankH * 0.22);
      const liquidH = tankBot - surfaceY;

      // Rozmiar klocka rośnie łagodnie z objętością V
      const sideScale = Math.pow(ph.volDm3 / 2.0, 1 / 3);
      const blockW = Math.min(tankW * 0.56, Math.max(46, 70 * sideScale));
      const blockH = Math.min(liquidH * 0.48, Math.max(40, 56 * sideScale));
      const blockX = tankX + (tankW - blockW) / 2;

      // Położenie równowagi klocka
      let eqTopY;
      if (ph.kind === "float") {
        eqTopY = surfaceY - blockH * (1 - ph.subFrac);
      } else if (ph.kind === "neutral") {
        eqTopY = surfaceY + (liquidH - blockH) * 0.42;
      } else {
        eqTopY = tankBot - blockH;
      }

      const bobAmp = state.viewMode === "anim" && state.playing && !state.dragging && ph.kind !== "sink"
        ? (ph.kind === "neutral" ? Math.sin(state.clock * 1.4) * 3.5 : Math.sin(state.clock * 2.2) * 2.6)
        : 0;
      const minTop = tankTop - 6;
      const maxTop = tankBot - blockH;
      const blockTopY = Math.max(minTop, Math.min(maxTop, eqTopY + state.blockOffset + bobAmp));
      const blockBotY = blockTopY + blockH;

      lastGeom = { blockX, blockTopY, blockW, blockH, eqTopY, minTop, maxTop, tankBot };

      // Tło cieczy (lekko zabarwione wg gęstości)
      const densNorm = (ph.rhoL - 700) / 700;
      const liqGrad = ctx.createLinearGradient(0, surfaceY, 0, tankBot);
      if (th.isDark) {
        liqGrad.addColorStop(0, `rgba(88,166,255,${0.18 + densNorm * 0.14})`);
        liqGrad.addColorStop(1, `rgba(38,104,190,${0.32 + densNorm * 0.18})`);
      } else {
        liqGrad.addColorStop(0, `rgba(27,77,110,${0.11 + densNorm * 0.09})`);
        liqGrad.addColorStop(1, `rgba(27,77,110,${0.22 + densNorm * 0.15})`);
      }

      // Ciecz z lekką falą na powierzchni
      const waveAmp = state.viewMode === "anim" && state.playing ? 1.8 : 0;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(tankX + 2, surfaceY);
      for (let i = 0; i <= 24; i++) {
        const px = tankX + 2 + ((tankW - 4) * i) / 24;
        const py = surfaceY + Math.sin(state.clock * 2.6 + i * 0.55) * waveAmp;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(tankX + tankW - 2, tankBot - 1);
      ctx.lineTo(tankX + 2, tankBot - 1);
      ctx.closePath();
      ctx.fillStyle = liqGrad;
      ctx.fill();

      // Linia powierzchni cieczy
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = tankX + 2 + ((tankW - 4) * i) / 24;
        const py = surfaceY + Math.sin(state.clock * 2.6 + i * 0.55) * waveAmp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = th.blueCol;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();

      // Podziałka głębokości i ciśnienia hydrostatycznego po lewej
      ctx.save();
      ctx.font = "11px monospace";
      ctx.fillStyle = th.inkMuted;
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      for (let k = 0; k <= 4; k++) {
        const frac = k / 4;
        const gy = surfaceY + frac * liquidH;
        ctx.beginPath();
        ctx.moveTo(tankX - 8, gy);
        ctx.lineTo(tankX, gy);
        ctx.stroke();
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        const depthTxt = `${fmtPl(frac, 2)} m`;
        ctx.fillText(depthTxt, tankX - 11, gy);
        if (!compact && (k === 2 || k === 4)) {
          const kpa = (ph.rhoL * G_ACCEL * frac) / 1000;
          ctx.fillStyle = th.blueCol;
          ctx.textAlign = "left";
          ctx.fillText(`+${fmtPl(kpa, 1)} kPa`, tankX + 6, gy - (k === 4 ? 8 : 7));
          ctx.fillStyle = th.inkMuted;
        }
      }
      ctx.fillStyle = th.inkSubtle;
      ctx.font = "10.5px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(compact ? "h [m]" : "głębokość h", tankX - 8, tankTop + 8);
      ctx.restore();

      // Rysowanie klocka z podziałem na część zanurzoną i wystającą
      ctx.save();
      const fillBody = ph.rhoB > ph.rhoL
        ? (th.isDark ? "#4B5563" : "#6E7681")
        : ph.rhoB === ph.rhoL
          ? th.goldCol
          : (th.isDark ? "#B07C4A" : "#C48D52");
      const fillBodySub = ph.rhoB > ph.rhoL
        ? (th.isDark ? "#374151" : "#565E68")
        : ph.rhoB === ph.rhoL
          ? th.goldCol
          : (th.isDark ? "#8C5D32" : "#9E6E3B");

      // Część wystająca
      ctx.fillStyle = fillBody;
      drawRoundedRect(ctx, blockX, blockTopY, blockW, blockH, 3);
      ctx.fill();

      // Część zanurzona (ciemniejszy odcień)
      if (blockBotY > surfaceY) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(blockX, Math.max(surfaceY, blockTopY), blockW, blockBotY - Math.max(surfaceY, blockTopY));
        ctx.clip();
        ctx.fillStyle = fillBodySub;
        drawRoundedRect(ctx, blockX, blockTopY, blockW, blockH, 3);
        ctx.fill();
        // Delikatny niebieski odcień wody na zanurzonej części
        ctx.fillStyle = th.isDark ? "rgba(88,166,255,0.16)" : "rgba(27,77,110,0.18)";
        ctx.fillRect(blockX, Math.max(surfaceY, blockTopY), blockW, blockBotY - Math.max(surfaceY, blockTopY));
        ctx.restore();
      }

      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.8;
      drawRoundedRect(ctx, blockX, blockTopY, blockW, blockH, 3);
      ctx.stroke();

      // Pozioma linia poziomu cieczy przerywana na klocku
      if (blockTopY < surfaceY && blockBotY > surfaceY) {
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = th.surfaceBg;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(blockX + 1, surfaceY);
        ctx.lineTo(blockX + blockW - 1, surfaceY);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      // Ścianki naczynia
      ctx.save();
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(tankX, tankTop);
      ctx.lineTo(tankX, tankBot);
      ctx.lineTo(tankX + tankW, tankBot);
      ctx.lineTo(tankX + tankW, tankTop);
      ctx.stroke();
      ctx.restore();

      // Etykieta cieczy nad górną krawędzią naczynia (z dala od klocka i wektorów)
      drawHaloText(
        ctx,
        compact ? `ciecz: ${ph.rhoL} kg/m³` : `ρ_cieczy = ${ph.rhoL} kg/m³`,
        tankX + tankW,
        tankTop - 10,
        th.blueCol,
        th.surfaceBg,
        "11px monospace",
        "right"
      );

      // Etykieta dna naczynia i ciśnienia (wyrównana do prawej, by nie kolidować z wektorem Fg)
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "11px monospace";
      ctx.textAlign = "right";
      ctx.fillText(`Δp(dno) = ${fmtHalfUp(ph.pBottom / 1000, 2)} kPa`, tankX + tankW, tankBot + 20);
      ctx.restore();

      // Wektory sił (skala wspólna zależna od max(Fg, Fw))
      const cx = blockX + blockW / 2;
      const cy = blockTopY + blockH / 2;
      const maxF = Math.max(ph.Fg, ph.Fw, 1);
      const maxArrow = Math.min(62, Math.max(44, tankH * 0.25));
      const fScale = maxArrow / maxF;

      // Fg — w dół (lekko w lewo)
      const lenFg = Math.max(18, ph.Fg * fScale);
      const lenFw = Math.max(18, ph.Fw * fScale);
      const xFg = cx - 10;
      const xFw = cx + 10;
      const yFgEnd = Math.min(h - 8, cy + lenFg);
      drawArrow(ctx, xFg, cy, xFg, yFgEnd, th.heatCol, 2.6);
      drawHaloSubText(ctx, "F", "g", xFg - 10, Math.min(tankBot - 8, cy + lenFg * 0.58), th.heatCol, th.surfaceBg, "italic bold 13px Georgia,serif", "9.5px sans-serif", "right");

      // Fw — w górę
      const yFwEnd = Math.max(14, cy - lenFw);
      drawArrow(ctx, xFw, cy, xFw, yFwEnd, th.blueCol, 2.6);
      drawHaloSubText(ctx, "F", "w", xFw + 10, Math.max(24, cy - lenFw * 0.62), th.blueCol, th.surfaceBg, "italic bold 13px Georgia,serif", "9.5px sans-serif", "left");

      // N — reakcja dna, gdy klocek spoczywa na dnie i N > 0
      if (ph.kind === "sink" && ph.N > 0.01) {
        const lenN = Math.max(14, ph.N * fScale);
        const xN = cx + Math.min(blockW * 0.36, 26);
        drawArrow(ctx, xN, tankBot - 1, xN, Math.max(16, tankBot - 1 - lenN), th.greenCol, 2.6);
        drawHaloText(ctx, "N", xN + 10, Math.max(24, tankBot - lenN * 0.6), th.greenCol, th.surfaceBg, "italic bold 13px Georgia,serif", "left", "middle");
      }

      // Czytelny podpis gęstości klocka nad wektorami (z halo)
      drawHaloText(
        ctx,
        `${ph.rhoB} kg/m³`,
        blockX + blockW / 2,
        blockTopY + blockH / 2 + 4,
        th.isDark ? "#F3F6FA" : "#FFFFFF",
        "rgba(0,0,0,0.48)",
        "bold 10.5px monospace",
        "center",
        "alphabetic"
      );

      // Prawy panel: wizualny pasek zanurzenia + paski sił
      const panelX = tankX + tankW + (compact ? 18 : 28);
      const panelW = w - panelX - 14;

      // 1. Pasek zanurzenia
      ctx.save();
      ctx.fillStyle = th.inkMain;
      ctx.font = "600 11.5px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("Zanurzenie", panelX, tankTop + 10);

      const barX = panelX;
      const barY = tankTop + 20;
      const barW = compact ? 24 : 28;
      const barH = compact ? 110 : 124;

      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, barX, barY, barW, barH, 4);
      ctx.fill();
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const fillH = barH * ph.subFrac;
      ctx.fillStyle = ph.kind === "sink" ? th.heatCol : ph.kind === "neutral" ? th.goldCol : th.blueCol;
      drawRoundedRect(ctx, barX + 2, barY + barH - fillH + 2, barW - 4, Math.max(0, fillH - 4), 2.5);
      ctx.fill();

      // Procent zanurzenia obok paska
      ctx.fillStyle = th.inkMain;
      ctx.font = "bold 18px monospace";
      ctx.fillText(`${fmtHalfUp(ph.subPct, 0)}%`, barX + barW + 10, barY + 26);

      ctx.fillStyle = th.inkMuted;
      ctx.font = "11px monospace";
      ctx.fillText(`ρc/ρ = ${fmtHalfUp(ph.ratio, 2)}`, barX + barW + 10, barY + 46);
      if (!compact) {
        ctx.fillStyle = th.inkSubtle;
        ctx.font = "10.5px sans-serif";
        const shortState = ph.kind === "float" ? "pływa" : ph.kind === "neutral" ? "zawieszone" : "tonie (dno)";
        ctx.fillText(shortState, barX + barW + 10, barY + 66);
        ctx.fillText(`V_zan = ${fmtHalfUp(ph.vSub * 1000, 2)} dm³`, barX + barW + 10, barY + 86);
      }

      // Znaczniki 0%, 50%, 100%
      ctx.font = "9.5px monospace";
      ctx.fillStyle = th.inkSubtle;
      ctx.fillText("0%", barX + barW + 10, barY + barH - 2);
      ctx.fillText("100%", barX + barW + 10, barY + 6);

      // 2. Porównanie długości wektorów sił
      const forcesY = barY + barH + 28;
      ctx.fillStyle = th.inkMain;
      ctx.font = "600 11px sans-serif";
      ctx.fillText("Bilans sił [N]", panelX, forcesY);

      const items = [
        { label: "Fg", val: ph.Fg, col: th.heatCol },
        { label: "Fw", val: ph.Fw, col: th.blueCol },
        { label: "N", val: ph.N, col: th.greenCol }
      ];
      const maxBarW = Math.max(44, panelW - (compact ? 26 : 58));
      items.forEach((it, idx) => {
        const y = forcesY + 14 + idx * 22;
        ctx.fillStyle = it.col;
        ctx.font = "italic bold 11.5px Georgia,serif";
        ctx.textAlign = "left";
        ctx.fillText(it.label, panelX, y + 9);

        const bx = panelX + 20;
        ctx.fillStyle = th.plateBg;
        ctx.fillRect(bx, y + 1, maxBarW, 10);
        const bw = (it.val / maxF) * maxBarW;
        ctx.fillStyle = it.col;
        ctx.fillRect(bx, y + 1, Math.max(it.val > 0 ? 2 : 0, bw), 10);
        if (!compact) {
          ctx.fillStyle = th.inkMuted;
          ctx.font = "10.5px monospace";
          ctx.textAlign = "left";
          ctx.fillText(fmtHalfUp(it.val, 1), bx + maxBarW + 5, y + 9);
        }
      });
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (state.viewMode === "anim" && state.playing) {
        state.clock += dt;
        if (!state.dragging) {
          // Sprężysty powrót klocka do równowagi
          const k = 28;
          const damp = 6.2;
          const acc = -k * state.blockOffset - damp * state.blockVel;
          state.blockVel += acc * dt;
          state.blockOffset += state.blockVel * dt;
          if (Math.abs(state.blockOffset) < 0.08 && Math.abs(state.blockVel) < 0.08) {
            state.blockOffset = 0;
            state.blockVel = 0;
          }
        }
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    // Obsługa dotyku i myszy (przeciąganie klocka w pionie)
    canvas.addEventListener("pointerdown", (e) => {
      if (!lastGeom) return;
      const r = canvas.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      if (px >= lastGeom.blockX - 10 && px <= lastGeom.blockX + lastGeom.blockW + 10 &&
          py >= lastGeom.blockTopY - 10 && py <= lastGeom.blockTopY + lastGeom.blockH + 10) {
        state.dragging = true;
        state.dragStartY = py;
        state.dragBaseOffset = state.blockOffset;
        state.blockVel = 0;
        canvas.setPointerCapture(e.pointerId);
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!state.dragging || !lastGeom) return;
      const r = canvas.getBoundingClientRect();
      const py = e.clientY - r.top;
      const raw = state.dragBaseOffset + (py - state.dragStartY);
      state.blockOffset = Math.max(lastGeom.minTop - lastGeom.eqTopY, Math.min(lastGeom.maxTop - lastGeom.eqTopY, raw));
      draw();
    });

    const releaseDrag = () => {
      state.dragging = false;
    };
    canvas.addEventListener("pointerup", releaseDrag);
    canvas.addEventListener("pointercancel", releaseDrag);

    // Klawiatura na canvasie
    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp" || e.key === "ArrowRight") {
        e.preventDefault();
        rhoBInput.value = String(Math.min(3000, Number(rhoBInput.value) + 20));
        draw();
      } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
        e.preventDefault();
        rhoBInput.value = String(Math.max(200, Number(rhoBInput.value) - 20));
        draw();
      }
    });

    [rhoBInput, rhoLInput, volInput].forEach((inp) => {
      inp.addEventListener("input", () => {
        state.blockVel = 0;
        draw();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const pr = PRESETS[btn.dataset.preset];
        if (!pr) return;
        rhoBInput.value = String(pr.rhoB);
        rhoLInput.value = String(pr.rhoL);
        volInput.value = String(pr.vol);
        state.blockOffset = 0;
        state.blockVel = 0;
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
        state.clock = 0;
        state.blockOffset = 0;
        state.blockVel = 0;
        rhoBInput.value = "600";
        rhoLInput.value = "1000";
        volInput.value = "2.0";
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
     2. G1 — Orbity kołowe i prędkości kosmiczne (RK4)
     =================================================================== */
  function mountOrbitSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja G1 · Grawitacja i mechanika nieba</p>
            <h3 class="sim-title">Orbity kołowe i prędkości kosmiczne</h3>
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
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Ziemia, tor satelity liczony metodą RK4, wektory prędkości i siły grawitacji oraz pasek prędkości z pierwszą i drugą prędkością kosmiczną"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Promień startowy <i>r</i>/<i>R</i><sub>Z</sub> <b class="mono" data-value="rRatio" aria-hidden="true"></b></span>
            <input type="range" min="1.0" max="4.0" step="0.1" value="1.0" data-param="rRatio">
          </label>
          <label class="sim-range-wrap">
            <span>Prędkość startowa <i>v</i>/<i>v</i><sub>I</sub> <b class="mono" data-value="vRatio" aria-hidden="true"></b></span>
            <input type="range" min="0.70" max="1.65" step="0.01" value="1.00" data-param="vRatio">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Rodzaje orbit">
          <button type="button" class="sim-preset" data-preset="circle" aria-pressed="true">Orbita kołowa 1,00</button>
          <button type="button" class="sim-preset" data-preset="ellipse" aria-pressed="false">Elipsa 1,15</button>
          <button type="button" class="sim-preset" data-preset="escape-edge" aria-pressed="false">Granica ucieczki √2</button>
          <button type="button" class="sim-preset" data-preset="escape" aria-pressed="false">Ucieczka 1,55</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Prędkość <i>v</i><sub>I</sub>(<i>r</i>)</span><strong class="mono" data-result="v1"></strong></div>
          <div><span>Prędkość <i>v</i><sub>II</sub>(<i>r</i>)</span><strong class="mono" data-result="v2"></strong></div>
          <div><span>Startowa <i>v</i></span><strong class="mono" data-result="v0"></strong></div>
          <div><span>Energia <i>ε</i></span><strong class="mono" data-result="eps"></strong></div>
          <div><span>Tor / okres <i>T</i></span><strong data-result="shape"></strong></div>
        </div>
        <p class="sim-hint">Ziemia: <i>R</i><sub>Z</sub> = 6371 km, <i>GM</i> = 3,986×10¹⁴ m³/s². Tor całkowany jest metodą RK4 w polu centralnym z zachowaniem energii właściwej <i>ε</i> = <i>v</i>²/2 − <i>GM</i>/<i>r</i>. Granica ucieczki występuje dla <i>v</i><sub>II</sub> = √2·<i>v</i><sub>I</sub>.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const rInput = root.querySelector('[data-param="rRatio"]');
    const vInput = root.querySelector('[data-param="vRatio"]');
    const rOut = root.querySelector('[data-value="rRatio"]');
    const vOut = root.querySelector('[data-value="vRatio"]');
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outV1 = root.querySelector('[data-result="v1"]');
    const outV2 = root.querySelector('[data-result="v2"]');
    const outV0 = root.querySelector('[data-result="v0"]');
    const outEps = root.querySelector('[data-result="eps"]');
    const outShape = root.querySelector('[data-result="shape"]');

    const state = {
      viewMode: "anim",
      playing: true,
      exactVRatio: 1.0,
      simX: 0,
      simY: 1.0,
      simVx: 1.0,
      simVy: 0,
      impacted: false,
      escaped: false,
      trail: [],
      trajPts: [],
      lastKey: ""
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function rk4Step(s, dt) {
      const accel = (x, y) => {
        const r2 = x * x + y * y;
        const r3 = r2 * Math.sqrt(r2);
        return [-x / r3, -y / r3];
      };
      const [ax1, ay1] = accel(s.x, s.y);
      const x2 = s.x + 0.5 * dt * s.vx;
      const y2 = s.y + 0.5 * dt * s.vy;
      const vx2 = s.vx + 0.5 * dt * ax1;
      const vy2 = s.vy + 0.5 * dt * ay1;
      const [ax2, ay2] = accel(x2, y2);

      const x3 = s.x + 0.5 * dt * vx2;
      const y3 = s.y + 0.5 * dt * vy2;
      const vx3 = s.vx + 0.5 * dt * ax2;
      const vy3 = s.vy + 0.5 * dt * ay2;
      const [ax3, ay3] = accel(x3, y3);

      const x4 = s.x + dt * vx3;
      const y4 = s.y + dt * vy3;
      const vx4 = s.vx + dt * ax3;
      const vy4 = s.vy + dt * ay3;
      const [ax4, ay4] = accel(x4, y4);

      return {
        x: s.x + (dt / 6) * (s.vx + 2 * vx2 + 2 * vx3 + vx4),
        y: s.y + (dt / 6) * (s.vy + 2 * vy2 + 2 * vy3 + vy4),
        vx: s.vx + (dt / 6) * (ax1 + 2 * ax2 + 2 * ax3 + ax4),
        vy: s.vy + (dt / 6) * (ay1 + 2 * ay2 + 2 * ay3 + ay4)
      };
    }

    function computeParams() {
      const rRatio = Number(rInput.value);
      const vRatio = state.exactVRatio;
      const r0 = rRatio * EARTH_R;
      const v1 = Math.sqrt(EARTH_GM / r0);           // m/s
      const v2 = Math.SQRT2 * v1;                    // m/s
      const v0 = vRatio * v1;                        // m/s
      const eps = 0.5 * v0 * v0 - EARTH_GM / r0;     // J/kg
      const v0Norm = vRatio / Math.sqrt(rRatio);     // w jednostkach GM=1, R_Z=1

      let kind = "ellipse";
      let label = "elipsa";
      let periodMin = null;
      let rMaxNorm = rRatio;

      if (Math.abs(vRatio - 1) < 0.005) {
        kind = "circle";
        label = "koło";
        periodMin = (2 * Math.PI * Math.sqrt(Math.pow(r0, 3) / EARTH_GM)) / 60;
        rMaxNorm = rRatio;
      } else if (Math.abs(vRatio - Math.SQRT2) < 0.003) {
        kind = "parabola";
        label = "parabola (granica ucieczki)";
        rMaxNorm = rRatio * 4.5;
      } else if (vRatio > Math.SQRT2 + 0.003) {
        kind = "hyperbola";
        label = "hiperbola (ucieczka)";
        rMaxNorm = rRatio * 4.5;
      } else if (vRatio < 1) {
        const rMinNorm = (rRatio * vRatio * vRatio) / (2 - vRatio * vRatio);
        if (rMinNorm < 0.998) {
          kind = "impact";
          label = "spadek na Ziemię";
        } else {
          kind = "ellipse";
          label = "elipsa";
          const a = r0 / (2 - vRatio * vRatio);
          periodMin = (2 * Math.PI * Math.sqrt(Math.pow(a, 3) / EARTH_GM)) / 60;
        }
        rMaxNorm = rRatio;
      } else {
        const aNorm = rRatio / (2 - vRatio * vRatio);
        const rApo = (rRatio * vRatio * vRatio) / (2 - vRatio * vRatio);
        rMaxNorm = rApo;
        kind = "ellipse";
        label = "elipsa";
        const a = aNorm * EARTH_R;
        periodMin = (2 * Math.PI * Math.sqrt(Math.pow(a, 3) / EARTH_GM)) / 60;
      }

      return { rRatio, vRatio, r0, v1, v2, v0, eps, v0Norm, kind, label, periodMin, rMaxNorm };
    }

    function precomputeOrbit(ph) {
      const pts = [];
      let s = { x: 0, y: ph.rRatio, vx: ph.v0Norm, vy: 0 };
      pts.push({ x: s.x, y: s.y });
      const baseDt = 0.025 * Math.pow(ph.rRatio, 1.1);
      let maxSteps = ph.kind === "circle" ? 300 : 1800;
      if (ph.kind === "parabola" || ph.kind === "hyperbola") maxSteps = 900;
      let impacted = false;
      const limitR = Math.max(ph.rRatio * 5.2, 8.5);
      let angleSum = 0;
      let prevAng = Math.atan2(s.y, s.x);

      for (let i = 0; i < maxSteps; i++) {
        const rNow = Math.hypot(s.x, s.y);
        const dt = baseDt * Math.min(2.2, Math.max(0.25, rNow / ph.rRatio));
        s = rk4Step(s, dt);
        const r = Math.hypot(s.x, s.y);
        pts.push({ x: s.x, y: s.y });
        if (i > 4 && r < 0.996) {
          impacted = true;
          break;
        }
        const ang = Math.atan2(s.y, s.x);
        let dAng = ang - prevAng;
        while (dAng > Math.PI) dAng -= 2 * Math.PI;
        while (dAng < -Math.PI) dAng += 2 * Math.PI;
        angleSum += Math.abs(dAng);
        prevAng = ang;
        if ((ph.kind === "circle" || ph.kind === "ellipse") && angleSum >= 2 * Math.PI + 0.04) break;
        if ((ph.kind === "parabola" || ph.kind === "hyperbola") && r > limitR) break;
      }
      return { pts, impacted };
    }

    function resetSatellite(ph) {
      state.simX = 0;
      state.simY = ph.rRatio;
      state.simVx = ph.v0Norm;
      state.simVy = 0;
      state.impacted = false;
      state.escaped = false;
      state.trail = [{ x: state.simX, y: state.simY }];
      const key = `${ph.rRatio.toFixed(2)}_${ph.vRatio.toFixed(5)}`;
      if (state.lastKey !== key) {
        state.lastKey = key;
        state.trajPts = precomputeOrbit(ph).pts;
      }
    }

    function syncUI(ph) {
      rOut.textContent = fmtHalfUp(ph.rRatio, 1);
      vOut.textContent = Math.abs(ph.vRatio - Math.SQRT2) < 0.002 ? "√2 (1,41)" : fmtHalfUp(ph.vRatio, 2);
      outV1.textContent = `${fmtHalfUp(ph.v1 / 1000, 2)} km/s`;
      outV2.textContent = `${fmtHalfUp(ph.v2 / 1000, 2)} km/s`;
      outV0.textContent = `${fmtHalfUp(ph.v0 / 1000, 2)} km/s`;
      outEps.textContent = `${fmtSigned(ph.eps / 1e6, 2)} MJ/kg`;
      if (ph.periodMin !== null) {
        const hrs = ph.periodMin / 60;
        const pTxt = hrs >= 2 ? `${fmtHalfUp(hrs, 1)} h` : `${Math.round(ph.periodMin)} min`;
        outShape.textContent = `${ph.label} · ${pTxt}`;
      } else {
        outShape.textContent = ph.label;
      }

      presetBtns.forEach((b) => {
        const pr = b.dataset.preset;
        const match =
          (pr === "circle" && Math.abs(ph.vRatio - 1.0) < 0.005) ||
          (pr === "ellipse" && Math.abs(ph.vRatio - 1.15) < 0.005) ||
          (pr === "escape-edge" && Math.abs(ph.vRatio - Math.SQRT2) < 0.003) ||
          (pr === "escape" && Math.abs(ph.vRatio - 1.55) < 0.005);
        b.setAttribute("aria-pressed", String(match));
      });
    }

    function draw() {
      const th = courseTheme();
      const ph = computeParams();
      const key = `${ph.rRatio.toFixed(2)}_${ph.vRatio.toFixed(5)}`;
      if (state.lastKey !== key) {
        resetSatellite(ph);
      }
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 600) < 520;
      const cssH = compact ? 330 : 320;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      // Obszar orbity + dolny pasek prędkości
      const barAreaH = 66;
      const skyH = h - barAreaH;
      const pad = 16;

      // Wyznacz skalę widoku tak, by cały tor (lub rozsądny fragment ucieczki) był widoczny
      let minX = -ph.rRatio, maxX = ph.rRatio, minY = -ph.rRatio, maxY = ph.rRatio;
      const cap = ph.kind === "parabola" || ph.kind === "hyperbola" ? ph.rRatio * 3.8 : ph.rRatio * 4.5;
      state.trajPts.forEach((pt) => {
        if (Math.hypot(pt.x, pt.y) <= cap) {
          minX = Math.min(minX, pt.x);
          maxX = Math.max(maxX, pt.x);
          minY = Math.min(minY, pt.y);
          maxY = Math.max(maxY, pt.y);
        }
      });
      minX = Math.min(minX, -1.25);
      maxX = Math.max(maxX, 1.25);
      minY = Math.min(minY, -1.25);
      maxY = Math.max(maxY, 1.25);
      const spanX = Math.max(2.6, maxX - minX + 0.9);
      const spanY = Math.max(2.6, maxY - minY + 0.9);
      const scale = Math.min((w - 2 * pad) / spanX, (skyH - 2 * pad) / spanY);
      const midX = (minX + maxX) / 2;
      const midY = (minY + maxY) / 2;
      const toX = (x) => w / 2 + (x - midX) * scale;
      const toY = (y) => skyH / 2 - (y - midY) * scale;

      // Przycinanie obszaru orbity, aby trajektorie ucieczki nie zachodziły na pasek prędkości
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, skyH);
      ctx.clip();

      // Siatka subtelna (okręgi r/R_Z)
      const ex = toX(0), ey = toY(0);
      ctx.save();
      ctx.strokeStyle = th.gridCol;
      ctx.lineWidth = 1;
      for (let rad = 1; rad <= 5; rad++) {
        const pxR = rad * scale;
        if (pxR < 20 || pxR > Math.max(w, skyH)) continue;
        ctx.beginPath();
        ctx.arc(ex, ey, pxR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Pełny wyliczony tor
      const orbitColor =
        ph.kind === "impact" ? th.heatCol :
        ph.kind === "parabola" ? th.goldCol :
        ph.kind === "hyperbola" ? th.heatCol :
        th.blueCol;

      ctx.save();
      ctx.strokeStyle = orbitColor;
      ctx.lineWidth = 2;
      ctx.setLineDash(ph.kind === "parabola" || ph.kind === "hyperbola" ? [6, 4] : []);
      ctx.beginPath();
      state.trajPts.forEach((pt, idx) => {
        const px = toX(pt.x), py = toY(pt.y);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();

      // Ziemia
      const earthPxR = Math.max(12, scale);
      ctx.save();
      // Subtelna atmosfera
      const atmo = ctx.createRadialGradient(ex, ey, earthPxR * 0.9, ex, ey, earthPxR * 1.24);
      atmo.addColorStop(0, th.isDark ? "rgba(88,166,255,0.28)" : "rgba(27,77,110,0.22)");
      atmo.addColorStop(1, "rgba(88,166,255,0)");
      ctx.fillStyle = atmo;
      ctx.beginPath();
      ctx.arc(ex, ey, earthPxR * 1.24, 0, Math.PI * 2);
      ctx.fill();

      const eGrad = ctx.createRadialGradient(ex - earthPxR * 0.3, ey - earthPxR * 0.3, earthPxR * 0.1, ex, ey, earthPxR);
      if (th.isDark) {
        eGrad.addColorStop(0, "#3D73A8");
        eGrad.addColorStop(1, "#193554");
      } else {
        eGrad.addColorStop(0, "#4B86AE");
        eGrad.addColorStop(1, "#1B4D6E");
      }
      ctx.fillStyle = eGrad;
      ctx.beginPath();
      ctx.arc(ex, ey, earthPxR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      if (earthPxR >= 18) {
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "600 10.5px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Ziemia", ex, ey + earthPxR * 0.28);
      }
      ctx.restore();

      // Punkt startowy r0
      const sx0 = toX(0), sy0 = toY(ph.rRatio);
      ctx.save();
      ctx.fillStyle = th.surfaceBg;
      ctx.strokeStyle = orbitColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx0, sy0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Satelita (w trybie statycznym pozycja startowa lub nieco dalej dla czytelności wektorów)
      let satX = state.simX, satY = state.simY, satVx = state.simVx, satVy = state.simVy;
      if (state.viewMode === "static") {
        satX = 0;
        satY = ph.rRatio;
        satVx = ph.v0Norm;
        satVy = 0;
      }

      const satPx = toX(satX), satPy = toY(satY);
      const rNow = Math.hypot(satX, satY);
      const vNow = Math.hypot(satVx, satVy);
      if (satPx >= -20 && satPx <= w + 20 && satPy >= -20 && satPy <= skyH + 20) {
        // Wektor prędkości v
        const vLen = Math.min(54, Math.max(22, 34 * (vNow / (1 / Math.sqrt(ph.rRatio)))));
        const uvx = satVx / (vNow || 1);
        const uvy = -satVy / (vNow || 1); // y canvas rośnie w dół
        drawArrow(ctx, satPx, satPy, satPx + uvx * vLen, satPy + uvy * vLen, th.greenCol, 2.4);
        drawHaloText(ctx, "v", satPx + uvx * (vLen + 11), satPy + uvy * (vLen + 11), th.greenCol, th.surfaceBg, "italic bold 12.5px Georgia,serif", "center", "middle");

        // Wektor siły grawitacji Fg (do środka Ziemi) z etykietą z boku grotu (nie nachodzi na napis Ziemia)
        const fMag = 1 / Math.max(0.5, rNow * rNow);
        const fLen = Math.min(44, Math.max(18, 30 * fMag * ph.rRatio * ph.rRatio));
        const ux = (ex - satPx) / (Math.hypot(ex - satPx, ey - satPy) || 1);
        const uy = (ey - satPy) / (Math.hypot(ex - satPx, ey - satPy) || 1);
        drawArrow(ctx, satPx, satPy, satPx + ux * fLen, satPy + uy * fLen, th.heatCol, 2.3);
        const perpX = -uy * 13;
        const perpY = ux * 13;
        drawHaloSubText(ctx, "F", "g", satPx + ux * (fLen * 0.62) + perpX, satPy + uy * (fLen * 0.62) + perpY, th.heatCol, th.surfaceBg, "italic bold 12px Georgia,serif", "9px sans-serif", "center", "middle");

        // Korpus satelity
        ctx.save();
        ctx.fillStyle = th.inkMain;
        ctx.strokeStyle = th.surfaceBg;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(satPx, satPy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Etykieta typu toru w rogu
      drawHaloText(ctx, ph.label, 12, 20, orbitColor, th.surfaceBg, "600 12px sans-serif", "left");
      if (state.impacted) {
        drawHaloText(ctx, "Spadek — wciśnij Od początku", w - 12, 20, th.heatCol, th.surfaceBg, "600 11px sans-serif", "right");
      }
      ctx.restore();

      // Dolny pasek prędkości z zaznaczonymi v_I i v_II
      const by = skyH + 24;
      const bx0 = compact ? 18 : 26;
      const bw = w - 2 * bx0;
      const vMaxScale = 1.75; // w jednostkach v_I

      ctx.save();
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, skyH + 2);
      ctx.lineTo(w, skyH + 2);
      ctx.stroke();

      // Segmenty paska: spadek/elipsa, elipsa ucieczki, ucieczka
      const xOf = (vr) => bx0 + (Math.min(vMaxScale, Math.max(0, vr)) / vMaxScale) * bw;
      const x1 = xOf(1.0);
      const x2 = xOf(Math.SQRT2);

      ctx.fillStyle = th.heatSoft;
      ctx.fillRect(bx0, by, x1 - bx0, 12);
      ctx.fillStyle = th.blueSoft;
      ctx.fillRect(x1, by, x2 - x1, 12);
      ctx.fillStyle = th.goldSoft;
      ctx.fillRect(x2, by, bx0 + bw - x2, 12);
      ctx.strokeStyle = th.lineSep;
      ctx.strokeRect(bx0, by, bw, 12);

      // Znaczniki v_I i v_II
      [
        { x: x1, label: "v₁", val: `${fmtHalfUp(ph.v1 / 1000, 2)}`, col: th.blueCol },
        { x: x2, label: "v₂", val: `${fmtHalfUp(ph.v2 / 1000, 2)}`, col: th.goldCol }
      ].forEach((m) => {
        ctx.strokeStyle = m.col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x, by - 5);
        ctx.lineTo(m.x, by + 17);
        ctx.stroke();
        ctx.fillStyle = m.col;
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        ctx.fillText(compact ? m.label : `${m.label} = ${m.val} km/s`, m.x, by + 31);
      });

      // Znacznik aktualnej prędkości v
      const xv = xOf(ph.vRatio);
      ctx.fillStyle = th.greenCol;
      ctx.beginPath();
      ctx.moveTo(xv, by - 2);
      ctx.lineTo(xv - 6, by - 11);
      ctx.lineTo(xv + 6, by - 11);
      ctx.closePath();
      ctx.fill();
      ctx.font = "bold 10.5px monospace";
      ctx.textAlign = xv > w - 70 ? "right" : xv < 70 ? "left" : "center";
      ctx.fillText(`v = ${fmtHalfUp(ph.v0 / 1000, 2)} km/s`, xv, by - 14);
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dtReal = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (state.viewMode === "anim" && state.playing) {
        const ph = computeParams();
        if (!state.impacted && !state.escaped) {
          const subSteps = 6;
          const dtSim = (dtReal * 1.15 * Math.pow(ph.rRatio, 1.0)) / subSteps;
          for (let i = 0; i < subSteps; i++) {
            const nxt = rk4Step({ x: state.simX, y: state.simY, vx: state.simVx, vy: state.simVy }, dtSim);
            state.simX = nxt.x;
            state.simY = nxt.y;
            state.simVx = nxt.vx;
            state.simVy = nxt.vy;
            const r = Math.hypot(state.simX, state.simY);
            if (r < 0.996) {
              state.impacted = true;
              break;
            }
            if ((ph.kind === "parabola" || ph.kind === "hyperbola") && r > Math.max(ph.rRatio * 4.2, 7.2)) {
              resetSatellite(ph);
              break;
            }
          }
        }
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    rInput.addEventListener("input", () => {
      resetSatellite(computeParams());
      draw();
    });

    vInput.addEventListener("input", () => {
      state.exactVRatio = Number(vInput.value);
      resetSatellite(computeParams());
      draw();
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const pr = btn.dataset.preset;
        if (pr === "circle") {
          state.exactVRatio = 1.0;
          vInput.value = "1.00";
        } else if (pr === "ellipse") {
          state.exactVRatio = 1.15;
          vInput.value = "1.15";
        } else if (pr === "escape-edge") {
          state.exactVRatio = Math.SQRT2;
          vInput.value = "1.41";
        } else if (pr === "escape") {
          state.exactVRatio = 1.55;
          vInput.value = "1.55";
        }
        resetSatellite(computeParams());
        draw();
      });
    });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        state.exactVRatio = Math.min(1.65, Number((state.exactVRatio + 0.02).toFixed(2)));
        vInput.value = state.exactVRatio.toFixed(2);
        resetSatellite(computeParams());
        draw();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        state.exactVRatio = Math.max(0.70, Number((state.exactVRatio - 0.02).toFixed(2)));
        vInput.value = state.exactVRatio.toFixed(2);
        resetSatellite(computeParams());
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
        rInput.value = "1.0";
        state.exactVRatio = 1.0;
        vInput.value = "1.00";
        state.lastKey = "";
        resetSatellite(computeParams());
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    resetSatellite(computeParams());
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
     3. FO01 — Efekt Dopplera
     =================================================================== */
  function mountDopplerSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja FO01 · Akustyka i zjawiska falowe</p>
            <h3 class="sim-title">Efekt Dopplera: zagęszczenie czół fal i zmiana częstotliwości</h3>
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
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Ruchome źródło fali emitujące okręgi czół fal, dwaj obserwatorzy oraz wykres porównawczy częstotliwości przed i za źródłem"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Prędkość źródła <i>v</i><sub>ź</sub>/<i>v</i> <b class="mono" data-value="beta" aria-hidden="true"></b></span>
            <input type="range" min="0.00" max="0.90" step="0.01" value="0.50" data-param="beta">
          </label>
          <label class="sim-range-wrap">
            <span>Częstotliwość własna <i>f</i><sub>0</sub> <b class="mono" data-value="f0" aria-hidden="true"></b></span>
            <input type="range" min="200" max="800" step="10" value="400" data-param="f0">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Przypadki prędkości źródła">
          <button type="button" class="sim-preset" data-preset="still" aria-pressed="false">Nieruchome 0,00</button>
          <button type="button" class="sim-preset" data-preset="mod" aria-pressed="false">Umiarkowane 0,30</button>
          <button type="button" class="sim-preset" data-preset="fast" aria-pressed="true">Szybkie 0,50</button>
          <button type="button" class="sim-preset" data-preset="near" aria-pressed="false">Blisko bariery 0,80</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Za źródłem <i>f</i><sub>za</sub></span><strong class="mono" data-result="fBack"></strong></div>
          <div><span>Własna <i>f</i><sub>0</sub></span><strong class="mono" data-result="f0"></strong></div>
          <div><span>Przed źródłem <i>f</i><sub>przed</sub></span><strong class="mono" data-result="fFront"></strong></div>
          <div><span><i>λ</i><sub>za</sub> / <i>λ</i><sub>0</sub></span><strong class="mono" data-result="lBack"></strong></div>
          <div><span><i>λ</i><sub>przed</sub> / <i>λ</i><sub>0</sub></span><strong class="mono" data-result="lFront"></strong></div>
        </div>
        <p class="sim-hint">Gdy źródło porusza się z prędkością <i>v</i><sub>ź</sub> &lt; <i>v</i>: <i>f</i><sub>przed</sub> = <i>f</i><sub>0</sub>/(1 − <i>v</i><sub>ź</sub>/<i>v</i>) rośnie (krótsza fala), a <i>f</i><sub>za</sub> = <i>f</i><sub>0</sub>/(1 + <i>v</i><sub>ź</sub>/<i>v</i>) maleje (dłuższa fala).</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const betaInput = root.querySelector('[data-param="beta"]');
    const f0Input = root.querySelector('[data-param="f0"]');
    const betaOut = root.querySelector('[data-value="beta"]');
    const f0Out = root.querySelector('[data-value="f0"]');
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outFBack = root.querySelector('[data-result="fBack"]');
    const outF0 = root.querySelector('[data-result="f0"]');
    const outFFront = root.querySelector('[data-result="fFront"]');
    const outLBack = root.querySelector('[data-result="lBack"]');
    const outLFront = root.querySelector('[data-result="lFront"]');

    const state = {
      viewMode: "anim",
      playing: true,
      phase: 0.45 // 0..1 cyklu przejazdu źródła przez strefę obserwacji
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const beta = Number(betaInput.value);
      const f0 = Number(f0Input.value);
      const fFront = f0 / (1 - beta);
      const fBack = f0 / (1 + beta);
      const lFront = 1 - beta;
      const lBack = 1 + beta;
      return { beta, f0, fFront, fBack, lFront, lBack };
    }

    function syncUI(ph) {
      betaOut.textContent = fmtHalfUp(ph.beta, 2);
      f0Out.textContent = `${ph.f0} Hz`;
      outFBack.textContent = `${Math.round(ph.fBack)} Hz`;
      outF0.textContent = `${ph.f0} Hz`;
      outFFront.textContent = `${Math.round(ph.fFront)} Hz`;
      outLBack.textContent = fmtHalfUp(ph.lBack, 2);
      outLFront.textContent = fmtHalfUp(ph.lFront, 2);

      presetBtns.forEach((b) => {
        const p = b.dataset.preset;
        const match =
          (p === "still" && Math.abs(ph.beta - 0) < 0.005) ||
          (p === "mod" && Math.abs(ph.beta - 0.30) < 0.005) ||
          (p === "fast" && Math.abs(ph.beta - 0.50) < 0.005) ||
          (p === "near" && Math.abs(ph.beta - 0.80) < 0.005);
        b.setAttribute("aria-pressed", String(match));
      });
    }

    function drawEarIcon(ctx, x, y, facing, color, bg) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(facing, 1);
      ctx.fillStyle = bg;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Zarys ucha
      ctx.beginPath();
      ctx.arc(0, -1, 5.2, -Math.PI * 0.75, Math.PI * 0.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0.5, 0.5, 2.2, -Math.PI * 0.4, Math.PI * 0.9);
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 600) < 520;
      const cssH = compact ? 330 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      // Podział: góra = pole falowe, dół = wykres słupkowy f_za, f_0, f_przed
      const chartH = 88;
      const waveH = h - chartH;
      const midY = waveH * 0.52;

      // Pozycja źródła (w trybie Statyczna centralnie z lekkim przesunięciem w prawo)
      const phaseEff = state.viewMode === "static" ? 0.55 : state.phase;
      const waveSpeed = compact ? 52 : 66; // px/s wirtualnych
      const emitCount = 9;
      // Okres emisji dopasowany wizualnie do f0
      const period = 0.28 * (400 / ph.f0);
      const tSpan = emitCount * period;
      const srcBaseX = w * 0.5;
      const srcX = ph.beta < 0.01
        ? srcBaseX
        : srcBaseX + (phaseEff - 0.5) * (compact ? 68 : 110) * Math.max(0.5, ph.beta);

      // Obszar przycinania dla fal
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, waveH - 1);
      ctx.clip();

      // Emitowane okręgi czół fal
      const fracAge = state.viewMode === "static" ? 0.45 : (state.phase * 10) % 1;
      for (let k = 0; k < emitCount; k++) {
        const age = (k + fracAge) * period;
        const r = waveSpeed * age * (ph.f0 / 400);
        const cx = srcX - ph.beta * waveSpeed * age * (ph.f0 / 400);
        const alpha = Math.max(0.14, 1 - age / (tSpan * 1.18));

        ctx.save();
        ctx.strokeStyle = th.isDark
          ? `rgba(140, 195, 255, ${alpha * 0.85})`
          : `rgba(27, 77, 110, ${alpha * 0.85})`;
        ctx.lineWidth = k === 0 ? 2.2 : 1.6;
        ctx.beginPath();
        ctx.arc(cx, midY, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Wektor prędkości źródła
      if (ph.beta > 0.02) {
        drawArrow(ctx, srcX, midY, srcX + 22 + ph.beta * 42, midY, th.heatCol, 2.5);
        drawHaloText(ctx, `vź = ${fmtHalfUp(ph.beta, 2)} v`, srcX + 12 + ph.beta * 22, midY - 14, th.heatCol, th.surfaceBg, "bold 11px monospace", "center");
      }

      // Źródło
      ctx.save();
      ctx.fillStyle = th.heatCol;
      ctx.strokeStyle = th.surfaceBg;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(srcX, midY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Obserwatorzy: za (lewo) i przed (prawo)
      const obsLeftX = 32;
      const obsRightX = w - 32;
      drawEarIcon(ctx, obsLeftX, midY, 1, th.blueCol, th.surfaceBg);
      drawHaloText(ctx, "za", obsLeftX, midY + 24, th.blueCol, th.surfaceBg, "600 11px sans-serif", "center");
      drawHaloText(ctx, `${Math.round(ph.fBack)} Hz`, obsLeftX, midY - 20, th.blueCol, th.surfaceBg, "bold 10.5px monospace", "center");

      drawEarIcon(ctx, obsRightX, midY, -1, th.heatCol, th.surfaceBg);
      drawHaloText(ctx, "przed", obsRightX, midY + 24, th.heatCol, th.surfaceBg, "600 11px sans-serif", "center");
      drawHaloText(ctx, `${Math.round(ph.fFront)} Hz`, obsRightX, midY - 20, th.heatCol, th.surfaceBg, "bold 10.5px monospace", "center");

      // Etykiety kierunku zagęszczenia/rozrzedzenia
      drawHaloText(ctx, "dłuższa λ · niższy ton", Math.max(82, srcX - 92), waveH - 12, th.blueCol, th.surfaceBg, "10.5px sans-serif", "center");
      drawHaloText(ctx, "krótsza λ · wyższy ton", Math.min(w - 82, srcX + 92), waveH - 12, th.heatCol, th.surfaceBg, "10.5px sans-serif", "center");
      ctx.restore();

      // Separator + wykres słupkowy porównawczy
      ctx.save();
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, waveH);
      ctx.lineTo(w, waveH);
      ctx.stroke();

      const bars = [
        { label: "f za", val: ph.fBack, col: th.blueCol },
        { label: "f₀", val: ph.f0, col: th.inkMuted },
        { label: "f przed", val: ph.fFront, col: th.heatCol }
      ];
      const maxF = Math.max(ph.fFront * 1.12, ph.f0 * 1.4);
      const bx0 = compact ? 64 : 112;
      const maxBarW = Math.max(60, w - bx0 - (compact ? 64 : 88));

      ctx.fillStyle = th.inkSubtle;
      ctx.font = "10.5px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("Porównanie częstotliwości [Hz]", 12, waveH + 15);

      bars.forEach((b, i) => {
        const y = waveH + 26 + i * 20;
        ctx.fillStyle = b.col;
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "right";
        ctx.fillText(b.label, bx0 - 10, y + 10);

        ctx.fillStyle = th.plateBg;
        drawRoundedRect(ctx, bx0, y, maxBarW, 13, 3);
        ctx.fill();

        const bw = Math.max(3, (b.val / maxF) * maxBarW);
        ctx.fillStyle = b.col;
        drawRoundedRect(ctx, bx0, y, bw, 13, 3);
        ctx.fill();

        ctx.fillStyle = th.inkMain;
        ctx.font = "bold 10.5px monospace";
        ctx.textAlign = "left";
        ctx.fillText(`${Math.round(b.val)} Hz`, bx0 + maxBarW + 8, y + 10);
      });
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (state.viewMode === "anim" && state.playing) {
        state.phase = (state.phase + dt * 0.28) % 1;
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    [betaInput, f0Input].forEach((inp) => inp.addEventListener("input", draw));
    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.dataset.preset;
        if (p === "still") betaInput.value = "0.00";
        else if (p === "mod") betaInput.value = "0.30";
        else if (p === "fast") betaInput.value = "0.50";
        else if (p === "near") betaInput.value = "0.80";
        draw();
      });
    });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        betaInput.value = Math.min(0.90, Number(betaInput.value) + 0.05).toFixed(2);
        draw();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        betaInput.value = Math.max(0.00, Number(betaInput.value) - 0.05).toFixed(2);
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
        state.phase = 0.45;
        betaInput.value = "0.50";
        f0Input.value = "400";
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
     4. P1 — Prawa Kirchhoffa i obwód szeregowo-równoległy
     =================================================================== */
  function mountKirchhoffSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja P1 · Prąd stały i bilans mocy</p>
            <h3 class="sim-title">Prawa Kirchhoffa i obwód szeregowo-równoległy</h3>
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
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Schemat obwodu ze źródłem U, opornikiem R1 i blokiem równoległym R2 równolegle z R3, animacja ruchu ładunków oraz równania Kirchhoffa"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Napięcie <i>U</i> <b class="mono" data-value="u" aria-hidden="true"></b></span>
            <input type="range" min="3" max="24" step="1" value="12" data-param="u">
          </label>
          <label class="sim-range-wrap">
            <span><i>R</i><sub>1</sub> <b class="mono" data-value="r1" aria-hidden="true"></b></span>
            <input type="range" min="1" max="20" step="0.5" value="4" data-param="r1">
          </label>
          <label class="sim-range-wrap">
            <span><i>R</i><sub>2</sub> <b class="mono" data-value="r2" aria-hidden="true"></b></span>
            <input type="range" min="1" max="20" step="0.5" value="4" data-param="r2">
          </label>
          <label class="sim-range-wrap">
            <span><i>R</i><sub>3</sub> <b class="mono" data-value="r3" aria-hidden="true"></b></span>
            <input type="range" min="1" max="20" step="0.5" value="4" data-param="r3">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Konfiguracje oporników">
          <button type="button" class="sim-preset" data-preset="sym" aria-pressed="true">Symetryczny 4/4/4 Ω</button>
          <button type="button" class="sim-preset" data-preset="asym" aria-pressed="false">Niesymetryczny 2/6/3 Ω</button>
          <button type="button" class="sim-preset" data-preset="dom" aria-pressed="false">R₂ ≫ R₃ (2/18/2 Ω)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Opór <i>R</i><sub>z</sub></span><strong class="mono" data-result="rz"></strong></div>
          <div><span>Prąd główny <i>I</i></span><strong class="mono" data-result="i"></strong></div>
          <div><span><i>I</i><sub>2</sub> / <i>I</i><sub>3</sub></span><strong class="mono" data-result="i23"></strong></div>
          <div><span><i>U</i><sub>1</sub> / <i>U</i><sub>23</sub></span><strong class="mono" data-result="u123"></strong></div>
          <div><span>Moc <i>P</i><sub>z</sub> = Σ<i>P</i></span><strong class="mono" data-result="pz"></strong></div>
        </div>
        <p class="sim-hint">I prawo Kirchhoffa w węźle: <i>I</i> = <i>I</i><sub>2</sub> + <i>I</i><sub>3</sub>. II prawo w oczku: <i>U</i> = <i>U</i><sub>1</sub> + <i>U</i><sub>23</sub>. Prędkość i zagęszczenie kropek prądu umownego są proporcjonalne do natężenia w każdej gałęzi.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const uInput = root.querySelector('[data-param="u"]');
    const r1Input = root.querySelector('[data-param="r1"]');
    const r2Input = root.querySelector('[data-param="r2"]');
    const r3Input = root.querySelector('[data-param="r3"]');
    const uOut = root.querySelector('[data-value="u"]');
    const r1Out = root.querySelector('[data-value="r1"]');
    const r2Out = root.querySelector('[data-value="r2"]');
    const r3Out = root.querySelector('[data-value="r3"]');
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outRz = root.querySelector('[data-result="rz"]');
    const outI = root.querySelector('[data-result="i"]');
    const outI23 = root.querySelector('[data-result="i23"]');
    const outU123 = root.querySelector('[data-result="u123"]');
    const outPz = root.querySelector('[data-result="pz"]');

    const PRESETS = {
      sym: { u: 12, r1: 4, r2: 4, r3: 4 },
      asym: { u: 12, r1: 2, r2: 6, r3: 3 },
      dom: { u: 12, r1: 2, r2: 18, r3: 2 }
    };

    const state = {
      viewMode: "anim",
      playing: true,
      t: 0
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const U = Number(uInput.value);
      const R1 = Number(r1Input.value);
      const R2 = Number(r2Input.value);
      const R3 = Number(r3Input.value);
      const R23 = (R2 * R3) / (R2 + R3);
      const Rz = R1 + R23;
      const I = U / Rz;
      const U1 = I * R1;
      const U23 = I * R23;
      const I2 = U23 / R2;
      const I3 = U23 / R3;
      const Pz = U * I;
      const P1 = I * I * R1;
      const P2 = I2 * I2 * R2;
      const P3 = I3 * I3 * R3;
      return { U, R1, R2, R3, R23, Rz, I, U1, U23, I2, I3, Pz, P1, P2, P3 };
    }

    function syncUI(ph) {
      uOut.textContent = `${ph.U} V`;
      r1Out.textContent = `${fmtPl(ph.R1, ph.R1 % 1 ? 1 : 0)} Ω`;
      r2Out.textContent = `${fmtPl(ph.R2, ph.R2 % 1 ? 1 : 0)} Ω`;
      r3Out.textContent = `${fmtPl(ph.R3, ph.R3 % 1 ? 1 : 0)} Ω`;
      outRz.textContent = `${fmtHalfUp(ph.Rz, 2)} Ω`;
      outI.textContent = `${fmtHalfUp(ph.I, 2)} A`;
      outI23.textContent = `${fmtHalfUp(ph.I2, 2)} / ${fmtHalfUp(ph.I3, 2)} A`;
      outU123.textContent = `${fmtHalfUp(ph.U1, 1)} / ${fmtHalfUp(ph.U23, 1)} V`;
      outPz.textContent = `${fmtHalfUp(ph.Pz, 1)} W`;

      presetBtns.forEach((b) => {
        const pr = PRESETS[b.dataset.preset];
        const match = pr && pr.u === ph.U && pr.r1 === ph.R1 && pr.r2 === ph.R2 && pr.r3 === ph.R3;
        b.setAttribute("aria-pressed", String(Boolean(match)));
      });
    }

    function drawChargesOnSegment(ctx, x1, y1, x2, y2, currentA, phaseT, color, bg) {
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (len < 12) return;
      const spacing = Math.max(18, Math.min(48, 52 / Math.max(0.35, Math.sqrt(currentA))));
      const count = Math.max(1, Math.floor(len / spacing));
      const speed = 28 * Math.min(4.2, currentA);
      const offset = (phaseT * speed) % spacing;
      const ux = (x2 - x1) / len;
      const uy = (y2 - y1) / len;
      const r = Math.min(4.2, Math.max(2.3, 2.0 + Math.sqrt(currentA) * 0.9));

      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = bg;
      ctx.lineWidth = 1;
      for (let i = 0; i <= count; i++) {
        const d = offset + i * spacing;
        if (d < 4 || d > len - 4) continue;
        ctx.beginPath();
        ctx.arc(x1 + ux * d, y1 + uy * d, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawResistor(ctx, cx, cy, w, h, labelTop, labelBot, th, accent) {
      ctx.save();
      ctx.fillStyle = th.surfaceBg;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.1;
      drawRoundedRect(ctx, cx - w / 2, cy - h / 2, w, h, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = th.inkMain;
      ctx.font = "bold 11.5px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(labelTop, cx, cy + 0.5);
      if (labelBot) {
        ctx.fillStyle = th.inkMuted;
        ctx.font = "10.5px monospace";
        ctx.fillText(labelBot, cx, cy + h / 2 + 12);
      }
      ctx.restore();
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 600) < 520;
      const cssH = compact ? 310 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      // Geometria schematu (poziome gałęzie równoległe po prawej)
      const leftX = compact ? 42 : 68;
      const nodeAX = compact ? w * 0.44 : w * 0.43;
      const nodeBX = compact ? w - 34 : w - 68;
      const topY = 58;
      const parTopY = 58;
      const parBotY = 128;
      const parMidY = (parTopY + parBotY) / 2;
      const botY = 198;

      // Przewody główne
      ctx.save();
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 2.2;
      // Lewy pion (z przerwą na źródło)
      ctx.beginPath();
      ctx.moveTo(leftX, botY);
      ctx.lineTo(leftX, 142);
      ctx.moveTo(leftX, 114);
      ctx.lineTo(leftX, topY);
      // Górna gałąź z R1 do węzła A
      ctx.lineTo(nodeAX, topY);
      // Przejście do oczka równoległego (rail A)
      ctx.moveTo(nodeAX, parTopY);
      ctx.lineTo(nodeAX, parBotY);
      // Dwie gałęzie równoległe R2 i R3
      ctx.moveTo(nodeAX, parTopY);
      ctx.lineTo(nodeBX, parTopY);
      ctx.moveTo(nodeAX, parBotY);
      ctx.lineTo(nodeBX, parBotY);
      // Rail B i powrót dołem
      ctx.moveTo(nodeBX, parTopY);
      ctx.lineTo(nodeBX, parBotY);
      ctx.moveTo(nodeBX, parBotY);
      ctx.lineTo(nodeBX, botY);
      ctx.lineTo(leftX, botY);
      ctx.stroke();
      ctx.restore();

      // Animowane ładunki (prąd umowny: + -> R1 -> A -> R2/R3 -> B -> -)
      const tAnim = state.viewMode === "static" ? 0.35 : state.t;
      drawChargesOnSegment(ctx, leftX, 114, leftX, topY, ph.I, tAnim, th.heatCol, th.surfaceBg);
      drawChargesOnSegment(ctx, leftX, topY, nodeAX, topY, ph.I, tAnim, th.heatCol, th.surfaceBg);
      drawChargesOnSegment(ctx, nodeAX, parTopY, nodeBX, parTopY, ph.I2, tAnim, th.blueCol, th.surfaceBg);
      drawChargesOnSegment(ctx, nodeAX, parBotY, nodeBX, parBotY, ph.I3, tAnim, th.greenCol, th.surfaceBg);
      drawChargesOnSegment(ctx, nodeAX, parTopY, nodeAX, parBotY, ph.I3, tAnim, th.greenCol, th.surfaceBg);
      drawChargesOnSegment(ctx, nodeBX, parTopY, nodeBX, parBotY, ph.I2, tAnim, th.blueCol, th.surfaceBg);
      drawChargesOnSegment(ctx, nodeBX, parBotY, nodeBX, botY, ph.I, tAnim, th.heatCol, th.surfaceBg);
      drawChargesOnSegment(ctx, nodeBX, botY, leftX, botY, ph.I, tAnim, th.heatCol, th.surfaceBg);
      drawChargesOnSegment(ctx, leftX, botY, leftX, 142, ph.I, tAnim, th.heatCol, th.surfaceBg);

      // Źródło napięcia U (ogniwo)
      ctx.save();
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(leftX - 18, 118);
      ctx.lineTo(leftX + 18, 118); // + długa
      ctx.stroke();
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(leftX - 9, 138);
      ctx.lineTo(leftX + 9, 138); // - krótka
      ctx.stroke();
      ctx.fillStyle = th.heatCol;
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "right";
      ctx.fillText("+", leftX - 20, 118);
      ctx.fillStyle = th.inkMuted;
      ctx.fillText("−", leftX - 20, 142);
      drawHaloText(ctx, `U = ${ph.U} V`, leftX + 22, 128, th.inkMain, th.surfaceBg, "bold 11.5px monospace", "left", "middle");
      ctx.restore();

      // Oporniki R1, R2, R3
      const rw = compact ? 54 : 68;
      drawResistor(ctx, (leftX + nodeAX) / 2, topY, rw, 26, `R₁=${fmtPl(ph.R1, ph.R1 % 1 ? 1 : 0)}Ω`, `U₁ = ${fmtHalfUp(ph.U1, 1)} V`, th, th.heatCol);
      const rParX = (nodeAX + nodeBX) / 2;
      drawResistor(ctx, rParX, parTopY, rw, 26, `R₂=${fmtPl(ph.R2, ph.R2 % 1 ? 1 : 0)}Ω`, `I₂ = ${fmtHalfUp(ph.I2, 2)} A`, th, th.blueCol);
      drawResistor(ctx, rParX, parBotY, rw, 26, `R₃=${fmtPl(ph.R3, ph.R3 % 1 ? 1 : 0)}Ω`, `I₃ = ${fmtHalfUp(ph.I3, 2)} A`, th, th.greenCol);

      // Węzły A i B
      [[nodeAX, topY, "A"], [nodeBX, parBotY, "B"]].forEach(([nx, ny, nm]) => {
        ctx.save();
        ctx.fillStyle = th.inkMain;
        ctx.beginPath();
        ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
        ctx.fill();
        drawHaloText(ctx, nm, nx, ny - 14, th.inkMain, th.surfaceBg, "bold 11.5px sans-serif", "center");
        ctx.restore();
      });

      // Etykiety natężeń prądu na przewodach
      drawHaloText(ctx, `I = ${fmtHalfUp(ph.I, 2)} A`, (leftX + nodeAX) / 2, topY - 26, th.heatCol, th.surfaceBg, "bold 11px monospace", "center");
      drawHaloText(ctx, `U₂₃ = ${fmtHalfUp(ph.U23, 1)} V`, rParX, parTopY - 26, th.blueCol, th.surfaceBg, "bold 10.5px monospace", "center");

      // Równania Kirchhoffa + pasek bilansu mocy u dołu
      const infoY = botY + 28;
      ctx.save();
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, botY + 14);
      ctx.lineTo(w, botY + 14);
      ctx.stroke();

      ctx.font = compact ? "10.5px monospace" : "11.5px monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = th.inkMain;
      const eq1 = `Węzeł A:  I = I₂ + I₃   (${fmtHalfUp(ph.I, 2)} = ${fmtHalfUp(ph.I2, 2)} + ${fmtHalfUp(ph.I3, 2)} A)`;
      const eq2 = `Oczko:    U = U₁ + U₂₃  (${fmtHalfUp(ph.U, 1)} = ${fmtHalfUp(ph.U1, 1)} + ${fmtHalfUp(ph.U23, 1)} V)`;
      ctx.fillText(eq1, 14, infoY + 8);
      ctx.fillText(eq2, 14, infoY + 25);

      // Pasek podziału mocy P1 + P2 + P3 = Pz
      const barY = infoY + 38;
      const barX = 14;
      const barW = w - 28;
      const barH = 14;
      ctx.fillStyle = th.plateBg;
      ctx.fillRect(barX, barY, barW, barH);
      const w1 = (ph.P1 / ph.Pz) * barW;
      const w2 = (ph.P2 / ph.Pz) * barW;
      const w3 = Math.max(0, barW - w1 - w2);
      ctx.fillStyle = th.heatCol;
      ctx.fillRect(barX, barY, w1, barH);
      ctx.fillStyle = th.blueCol;
      ctx.fillRect(barX + w1, barY, w2, barH);
      ctx.fillStyle = th.greenCol;
      ctx.fillRect(barX + w1 + w2, barY, w3, barH);
      ctx.strokeStyle = th.lineSep;
      ctx.strokeRect(barX, barY, barW, barH);

      ctx.font = "10.5px monospace";
      ctx.fillStyle = th.inkMuted;
      ctx.fillText(
        `Moc: P₁=${fmtHalfUp(ph.P1, 1)} W · P₂=${fmtHalfUp(ph.P2, 1)} W · P₃=${fmtHalfUp(ph.P3, 1)} W  (Σ = ${fmtHalfUp(ph.Pz, 1)} W)`,
        barX,
        barY + 28
      );
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.viewMode === "anim" && state.playing) {
        state.t += dt;
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    [uInput, r1Input, r2Input, r3Input].forEach((inp) => inp.addEventListener("input", draw));
    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const pr = PRESETS[btn.dataset.preset];
        if (!pr) return;
        uInput.value = String(pr.u);
        r1Input.value = String(pr.r1);
        r2Input.value = String(pr.r2);
        r3Input.value = String(pr.r3);
        draw();
      });
    });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        uInput.value = String(Math.min(24, Number(uInput.value) + 1));
        draw();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        uInput.value = String(Math.max(3, Number(uInput.value) - 1));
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
        state.t = 0;
        uInput.value = "12";
        r1Input.value = "4";
        r2Input.value = "4";
        r3Input.value = "4";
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
     5. FJ04 — Rozszczepienie i synteza jądrowa
     =================================================================== */
  function mountNuclearReactionSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja FJ04 · Reakcje jądrowe i deficyt masy</p>
            <h3 class="sim-title">Rozszczepienie ²³⁵U i synteza D + T</h3>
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
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Animacja reakcji rozszczepienia jądra uranu 235 lub syntezy deuteru z trytem z bilansem nukleonów i wykresem energii na nukleon"></canvas>
        </div>
        <div class="sim-presets" role="group" aria-label="Typ reakcji jądrowej">
          <button type="button" class="sim-preset" data-rxn="fission" aria-pressed="true">Rozszczepienie ²³⁵U + n</button>
          <button type="button" class="sim-preset" data-rxn="fusion" aria-pressed="false">Synteza D + T</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Bilans <i>A</i> / <i>Z</i></span><strong class="mono" data-result="az"></strong></div>
          <div><span>Deficyt masy Δ<i>m</i></span><strong class="mono" data-result="dm"></strong></div>
          <div><span>Energia reakcji <i>Q</i></span><strong class="mono" data-result="q"></strong></div>
          <div><span>Energia / nukleon</span><strong class="mono" data-result="perN"></strong></div>
          <div><span>Równanie</span><strong data-result="eq"></strong></div>
        </div>
        <p class="sim-hint">Dokładne masy izotopowe (1 u → 931,5 MeV): dla kanału ²³⁵U + ¹n → ¹⁴¹Ba + ⁹²Kr + 3¹n deficyt Δ<i>m</i> = 0,1860 u daje <i>Q</i> = 173,3 MeV (0,73 MeV/nukleon; z rozpadami następczymi ~200 MeV). Dla syntezy D + T → ⁴He + ¹n jest to Δ<i>m</i> = 0,0189 u i <i>Q</i> = 17,6 MeV (3,52 MeV/nukleon — ok. 4,8× więcej na nukleon).</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const rxnBtns = [...root.querySelectorAll("[data-rxn]")];
    const outAZ = root.querySelector('[data-result="az"]');
    const outDM = root.querySelector('[data-result="dm"]');
    const outQ = root.querySelector('[data-result="q"]');
    const outPerN = root.querySelector('[data-result="perN"]');
    const outEq = root.querySelector('[data-result="eq"]');

    const DATA = {
      fission: {
        A: 236,
        Z: 92,
        dm: 0.1860,
        Q: 173.3,
        perN: 173.3 / 236, // 0.734 MeV/nukleon
        eqShort: "²³⁵U + n → ¹⁴¹Ba + ⁹²Kr + 3n"
      },
      fusion: {
        A: 5,
        Z: 2,
        dm: 0.0189,
        Q: 17.6,
        perN: 17.6 / 5, // 3.52 MeV/nukleon
        eqShort: "D + T → ⁴He (3,5) + n (14,1 MeV)"
      }
    };

    const state = {
      viewMode: "anim",
      playing: true,
      mode: "fission",
      phase: 0.0 // 0..1
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function syncUI() {
      const d = DATA[state.mode];
      outAZ.textContent = `A = ${d.A} · Z = ${d.Z}`;
      outDM.textContent = `${fmtPl(d.dm, 4)} u`;
      outQ.textContent = `${fmtHalfUp(d.Q, 1)} MeV`;
      outPerN.textContent = `${fmtHalfUp(d.perN, 2)} MeV/nukl.`;
      outEq.textContent = d.eqShort;
      rxnBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.rxn === state.mode)));
    }

    function drawNucleonCluster(ctx, cx, cy, countVis, radius, protonCol, neutronCol, bg) {
      ctx.save();
      // Deterministyczne upakowanie kropek nukleonów w kole
      const seedOff = countVis * 0.7;
      const dots = [];
      for (let i = 0; i < countVis; i++) {
        const rr = i === 0 && countVis > 1 ? 0 : Math.sqrt((i + 0.5) / countVis) * (radius - 3.6);
        const ang = i * 2.39996 + seedOff; // złoty kąt
        dots.push({ x: cx + Math.cos(ang) * rr, y: cy + Math.sin(ang) * rr, isP: i % 2 === 0 });
      }
      dots.forEach((d) => {
        ctx.fillStyle = d.isP ? protonCol : neutronCol;
        ctx.beginPath();
        ctx.arc(d.x, d.y, countVis <= 6 ? 6.2 : 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = bg;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });
      ctx.restore();
    }

    function drawNeutron(ctx, x, y, th, r = 5.5) {
      ctx.save();
      ctx.fillStyle = th.blueCol;
      ctx.strokeStyle = th.surfaceBg;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function drawEnergyFlash(ctx, cx, cy, strength, label, th) {
      if (strength <= 0.01) return;
      ctx.save();
      const rad = 18 + (1 - strength) * 70;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
      g.addColorStop(0, `rgba(224,179,84,${0.75 * strength})`);
      g.addColorStop(0.55, `rgba(240,113,82,${0.32 * strength})`);
      g.addColorStop(1, "rgba(240,113,82,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = th.goldCol;
      ctx.globalAlpha = strength * 0.9;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 16 + (1 - strength) * 56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = Math.min(1, Math.max(0.9, strength * 1.3));
      drawHaloText(ctx, label, cx, cy - 30 - (1 - strength) * 14, th.goldCol, th.surfaceBg, "bold 12px monospace", "center");
      ctx.restore();
    }

    function draw() {
      const th = courseTheme();
      syncUI();

      const compact = (canvas.getBoundingClientRect().width || 600) < 520;
      const cssH = compact ? 320 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      const chartH = 82;
      const stageH = h - chartH;
      const cx = w * 0.5;
      const cy = stageH * 0.48;
      const ph = state.viewMode === "static" ? 0.68 : state.phase;

      // Subtelny nagłówek etapu
      const stageTxt =
        ph < 0.36 ? "1. Zbliżenie reagentów" :
        ph < 0.52 ? "2. Zderzenie i emisja energii Q" :
        "3. Rozlot produktów (zachowanie A i Z)";
      drawHaloText(ctx, stageTxt, 12, 18, th.inkMuted, th.surfaceBg, "600 11px sans-serif", "left");

      if (state.mode === "fission") {
        if (ph < 0.36) {
          const p = ph / 0.36;
          const nX = cx - (compact ? 112 : 165) * (1 - p) - 26;
          drawNucleonCluster(ctx, cx, cy, 28, compact ? 27 : 31, th.heatCol, th.blueCol, th.surfaceBg);
          drawNeutron(ctx, nX, cy, th);
          drawArrow(ctx, nX + 8, cy, nX + 34, cy, th.blueCol, 1.8);
          drawHaloText(ctx, "²³⁵U", cx, cy + (compact ? 42 : 46), th.inkMain, th.surfaceBg, "bold 12px sans-serif", "center");
          drawHaloText(ctx, "¹n", nX, cy - 14, th.blueCol, th.surfaceBg, "bold 11px sans-serif", "center");
        } else if (ph < 0.52) {
          const p = (ph - 0.36) / 0.16;
          const pulse = 1 + Math.sin(p * Math.PI) * 0.18;
          drawEnergyFlash(ctx, cx, cy, Math.sin(p * Math.PI), "Q = 173,3 MeV", th);
          drawNucleonCluster(ctx, cx, cy, 30, (compact ? 29 : 33) * pulse, th.heatCol, th.blueCol, th.surfaceBg);
          drawHaloText(ctx, "²³⁶U*", cx, cy + 48, th.goldCol, th.surfaceBg, "bold 12px sans-serif", "center");
        } else {
          const p = (ph - 0.52) / 0.48;
          const flashFade = Math.max(0, 1 - p * 2.2);
          if (flashFade > 0) drawEnergyFlash(ctx, cx, cy, flashFade, "Q = 173,3 MeV", th);
          const sep = 26 + p * (compact ? 66 : 112);
          const baX = cx - sep * 0.72;
          const krX = cx + sep * 0.78;
          const baY = cy - 14 * p;
          const krY = cy + 16 * p;
          drawNucleonCluster(ctx, baX, baY, 18, compact ? 22 : 25, th.heatCol, th.blueCol, th.surfaceBg);
          drawNucleonCluster(ctx, krX, krY, 13, compact ? 18 : 21, th.heatCol, th.blueCol, th.surfaceBg);
          drawHaloText(ctx, "¹⁴¹Ba", baX, baY + 34, th.inkMain, th.surfaceBg, "bold 11.5px sans-serif", "center");
          drawHaloText(ctx, "⁹²Kr", krX, krY + 31, th.inkMain, th.surfaceBg, "bold 11.5px sans-serif", "center");

          // 3 szybkie neutrony
          const nAngs = [-0.55, 0.05, 0.78];
          nAngs.forEach((a, i) => {
            const dist = 28 + p * (compact ? 94 : 148) + i * 6;
            const nx = cx + Math.cos(a) * dist * 0.88;
            const ny = cy + Math.sin(a) * dist * 0.56;
            drawNeutron(ctx, nx, ny, th, 4.8);
            if (p > 0.08) {
              drawHaloText(ctx, "n", nx, ny - 10, th.blueCol, th.surfaceBg, "bold 10px monospace", "center");
            }
          });
        }
      } else {
        // Synteza D + T -> 4He + n
        if (ph < 0.36) {
          const p = ph / 0.36;
          const dx = (compact ? 96 : 145) * (1 - p) + 18;
          drawNucleonCluster(ctx, cx - dx, cy, 2, 12, th.heatCol, th.blueCol, th.surfaceBg);
          drawNucleonCluster(ctx, cx + dx, cy, 3, 14, th.heatCol, th.blueCol, th.surfaceBg);
          drawArrow(ctx, cx - dx + 14, cy, cx - dx + 38, cy, th.heatCol, 1.8);
          drawArrow(ctx, cx + dx - 16, cy, cx + dx - 40, cy, th.blueCol, 1.8);
          drawHaloText(ctx, "²H (D)", cx - dx, cy + 28, th.inkMain, th.surfaceBg, "bold 11.5px sans-serif", "center");
          drawHaloText(ctx, "³H (T)", cx + dx, cy + 30, th.inkMain, th.surfaceBg, "bold 11.5px sans-serif", "center");
        } else if (ph < 0.52) {
          const p = (ph - 0.36) / 0.16;
          drawEnergyFlash(ctx, cx, cy, Math.sin(p * Math.PI), "Q = 17,6 MeV", th);
          drawNucleonCluster(ctx, cx, cy, 5, 16 * (1 + Math.sin(p * Math.PI) * 0.16), th.heatCol, th.blueCol, th.surfaceBg);
          drawHaloText(ctx, "⁵He*", cx, cy + 34, th.goldCol, th.surfaceBg, "bold 12px sans-serif", "center");
        } else {
          const p = (ph - 0.52) / 0.48;
          const flashFade = Math.max(0, 1 - p * 2.1);
          if (flashFade > 0) drawEnergyFlash(ctx, cx, cy, flashFade, "Q = 17,6 MeV", th);
          // Z zasady zachowania pędu neutron leci ~4× dalej niż cząstka α
          const alphaDist = 18 + p * (compact ? 38 : 60);
          const neutDist = 24 + p * (compact ? 112 : 168);
          drawNucleonCluster(ctx, cx - alphaDist, cy, 4, 15, th.heatCol, th.blueCol, th.surfaceBg);
          drawNeutron(ctx, cx + neutDist, cy, th, 6.2);
          drawArrow(ctx, cx - alphaDist - 12, cy, cx - alphaDist - 32, cy, th.greenCol, 1.8);
          drawArrow(ctx, cx + neutDist + 9, cy, cx + neutDist + 34, cy, th.blueCol, 1.8);
          drawHaloText(ctx, "⁴He (3,5 MeV)", cx - alphaDist, cy + 30, th.greenCol, th.surfaceBg, "bold 11px sans-serif", "center");
          drawHaloText(ctx, "¹n (14,1 MeV)", Math.min(w - 50, cx + neutDist), cy + 26, th.blueCol, th.surfaceBg, "bold 11px sans-serif", "center");
        }
      }

      // Dolny wykres porównawczy: Energia na nukleon [MeV/nukleon]
      ctx.save();
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, stageH);
      ctx.lineTo(w, stageH);
      ctx.stroke();

      ctx.fillStyle = th.inkSubtle;
      ctx.font = "10.5px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(
        compact
          ? "Energia/nukleon [MeV/n] · synteza ≈ 4,8×"
          : "Energia na nukleon [MeV/nukleon]  ·  synteza ≈ 4,8× więcej niż rozszczepienie",
        12,
        stageH + 16
      );

      const bars = [
        { key: "fission", label: "Rozszczepienie ²³⁵U", val: DATA.fission.perN, col: th.heatCol },
        { key: "fusion", label: "Synteza D + T", val: DATA.fusion.perN, col: th.greenCol }
      ];
      const bx0 = compact ? 128 : 164;
      const maxBarW = Math.max(60, w - bx0 - (compact ? 74 : 92));
      const maxVal = 4.0;

      bars.forEach((b, i) => {
        const y = stageH + 28 + i * 24;
        const active = b.key === state.mode;
        ctx.fillStyle = active ? th.inkMain : th.inkMuted;
        ctx.font = active ? "bold 11px sans-serif" : "11px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(b.label, bx0 - 10, y + 11);

        ctx.fillStyle = th.plateBg;
        drawRoundedRect(ctx, bx0, y, maxBarW, 15, 3);
        ctx.fill();

        const bw = (b.val / maxVal) * maxBarW;
        ctx.fillStyle = b.col;
        ctx.globalAlpha = active ? 1 : 0.42;
        drawRoundedRect(ctx, bx0, y, bw, 15, 3);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = active ? th.inkMain : th.inkMuted;
        ctx.font = "bold 10.5px monospace";
        ctx.textAlign = "left";
        ctx.fillText(`${fmtHalfUp(b.val, 2)} MeV/n`, bx0 + maxBarW + 8, y + 11);
      });
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.viewMode === "anim" && state.playing) {
        state.phase = (state.phase + dt * 0.22) % 1;
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    rxnBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.rxn;
        state.phase = 0.0;
        draw();
      });
    });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        state.mode = state.mode === "fission" ? "fusion" : "fission";
        state.phase = 0.0;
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
        state.mode = "fission";
        state.phase = 0.0;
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

  window.FizCourseSims3 = {
    mountBuoyancySim,
    mountOrbitSim,
    mountDopplerSim,
    mountKirchhoffSim,
    mountNuclearReactionSim
  };
})();
