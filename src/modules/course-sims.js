/* =====================================================================
   fizLOGOS — Moduł symulacji kursowych (Partia 1: FO04, FA02, M4, D2)
   100% offline Canvas, estetyka Ciechanowski / Quanta, motyw antracyt,
   obsługa klawiatury, dotyku oraz trybu Animacja | Statyczna.
   ===================================================================== */
(function () {
  "use strict";

  const G_ACCEL = 9.81;
  const H_EV14 = 0.41356677; // Stała Plancka h [eV * 10^-14 s] -> E[eV] = H_EV14 * f[10^14 Hz]
  const C_14 = 2997.92;      // c w jednostkach [nm * 10^14 Hz] -> lambda[nm] = C_14 / f[10^14 Hz]

  function courseTheme() {
    const p = simPalette();
    const isDark = document.documentElement.dataset.theme === "antracyt";
    return {
      isDark,
      p,
      surfaceBg: isDark ? "#0D1117" : p.surface,
      plateBg: isDark ? "#151B23" : p.plate,
      inkMain: isDark ? "#E6EDF3" : p.ink,
      inkMuted: isDark ? "#9AA4B2" : p.muted,
      inkSubtle: isDark ? "#6E7681" : p.subtle,
      blueCol: isDark ? "#58A6FF" : p.cke,
      heatCol: isDark ? "#F07152" : p.heat,
      goldCol: isDark ? "#E0B354" : p.work,
      greenCol: isDark ? "#4CC38A" : p.own,
      lineSep: isDark ? "rgba(255,255,255,0.14)" : p.borderStrong,
      gridCol: isDark ? "rgba(255,255,255,0.07)" : "rgba(23,22,20,0.06)"
    };
  }

  function fmtSignedPl(val, dec = 1, forcePlus = false) {
    const eps = 0.5 * Math.pow(10, -dec);
    const clean = Math.abs(val) < eps ? 0 : val;
    const base = fmtPl(Math.abs(clean), dec);
    if (clean < 0) return `\u2212${base}`;
    if (clean > 0 && forcePlus) return `+${base}`;
    return base;
  }

  function drawHatchSupport(ctx, x1, x2, y, th, up = true) {
    ctx.save();
    ctx.strokeStyle = th.inkMain;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = th.inkMuted;
    const step = 7;
    const dir = up ? -1 : 1;
    for (let x = x1 + 3; x <= x2 - 2; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 5, y + 6 * dir);
      ctx.stroke();
    }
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
        if (state.viewMode === "static") state.playing = false;
        else state.playing = true;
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

  /* ===================================================================
     1. FO04 — Soczewki i obrazy (równanie cienkiej soczewki + promienie)
     =================================================================== */
  function mountLensSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Doświadczenie · Optyka geometryczna</p>
            <h3 class="sim-title">Soczewki i konstrukcja obrazu</h3>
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
          <canvas class="sim-canvas" role="img" aria-label="Interaktywna konstrukcja biegu promieni i obrazu tworzonego przez cienką soczewkę"></canvas>
        </div>
        <div class="sim-presets" role="group" aria-label="Rodzaj soczewki">
          <button type="button" class="sim-preset" data-lens="conv" aria-pressed="true">Skupiająca (<i>f</i> &gt; 0)</button>
          <button type="button" class="sim-preset" data-lens="div" aria-pressed="false">Rozpraszająca (<i>f</i> &lt; 0)</button>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Odległość przedmiotu <i>x</i> <b class="mono" data-value="x" aria-hidden="true"></b></span>
            <input type="range" min="4" max="42" step="1" value="18" data-param="x">
          </label>
          <label class="sim-range-wrap">
            <span>Ogniskowa |<i>f</i>| <b class="mono" data-value="f" aria-hidden="true"></b></span>
            <input type="range" min="6" max="24" step="1" value="12" data-param="f">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Przykłady z lekcji">
          <button type="button" class="sim-preset" data-preset="real" aria-pressed="true">x = 18 cm (rzeczywisty)</button>
          <button type="button" class="sim-preset" data-preset="focus" aria-pressed="false">x = f = 12 cm (w ognisku)</button>
          <button type="button" class="sim-preset" data-preset="virtual" aria-pressed="false">x = 6 cm (pozorny)</button>
          <button type="button" class="sim-preset" data-preset="div" aria-pressed="false">Rozpraszająca (f = −12 cm)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Położenie obrazu <i>y</i></span><strong class="mono" data-result="y"></strong></div>
          <div><span>Powiększenie <i>m</i></span><strong class="mono" data-result="m"></strong></div>
          <div><span>Rodzaj obrazu</span><strong data-result="kind"></strong></div>
          <div><span>Zdolność skupiająca <i>D</i></span><strong class="mono" data-result="power"></strong></div>
        </div>
        <p class="sim-hint">Przesuwaj <span class="sim-ink-blue">niebieski przedmiot</span> suwakiem lub bezpośrednio po osi. Równanie cienkiej soczewki 1/f = 1/x + 1/y daje <span class="sim-ink-heat">obraz rzeczywisty (y &gt; 0)</span> na przecięciu promieni lub <span class="sim-ink-heat">pozorny (y &lt; 0)</span> na przecięciu ich przedłużeń.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const xInput = root.querySelector('[data-param="x"]');
    const fInput = root.querySelector('[data-param="f"]');
    const xOut = root.querySelector('[data-value="x"]');
    const fOut = root.querySelector('[data-value="f"]');
    const lensBtns = [...root.querySelectorAll("[data-lens]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outY = root.querySelector('[data-result="y"]');
    const outM = root.querySelector('[data-result="m"]');
    const outKind = root.querySelector('[data-result="kind"]');
    const outPower = root.querySelector('[data-result="power"]');

    const simState = {
      lensType: "conv",
      viewMode: "anim",
      playing: true,
      phase: 0.4,
      dragging: false
    };
    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const x = Number(xInput.value);
      const absF = Number(fInput.value);
      const f = simState.lensType === "conv" ? absF : -absF;
      const isFocus = f > 0 && Math.abs(x - f) < 0.05;
      const y = isFocus ? Infinity : (f * x) / (x - f);
      const m = isFocus ? NaN : -y / x;
      const D = 100 / f;
      return { x, absF, f, y, m, D, isFocus };
    }

    function syncOutputs(phys) {
      xOut.textContent = `${fmtPl(phys.x, 0)} cm`;
      xInput.setAttribute("aria-valuetext", `${fmtPl(phys.x, 0)} centymetrów`);
      const fStr = `${fmtSignedPl(phys.f, 0, true)} cm`;
      fOut.textContent = fStr;
      fInput.setAttribute("aria-valuetext", `${fmtSignedPl(phys.f, 0, true)} centymetra`);

      lensBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lens === simState.lensType)));

      if (phys.isFocus) {
        outY.textContent = "\u221E";
        outM.textContent = "\u2014";
        outKind.textContent = "brak (x = f)";
      } else {
        outY.textContent = `${fmtSignedPl(phys.y, 1, true)} cm`;
        outM.textContent = fmtSignedPl(phys.m, 2, true);
        if (phys.y > 0) {
          outKind.textContent = phys.m < 0 ? "rzeczywisty, odwrócony" : "rzeczywisty, prosty";
        } else {
          outKind.textContent = "pozorny, prosty";
        }
      }
      outPower.textContent = `${fmtSignedPl(phys.D, 2, true)} D`;

      const activePreset =
        simState.lensType === "conv" && phys.absF === 12 && phys.x === 18 ? "real" :
        simState.lensType === "conv" && phys.absF === 12 && phys.x === 12 ? "focus" :
        simState.lensType === "conv" && phys.absF === 12 && phys.x === 6 ? "virtual" :
        simState.lensType === "div" && phys.absF === 12 && phys.x === 18 ? "div" : "";
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === activePreset)));
    }

    function drawPulseOnLine(ctx, x1, y1, x2, y2, u, col) {
      const px = x1 + (x2 - x1) * u;
      const py = y1 + (y2 - y1) * u;
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, 3.3, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = col === "#58A6FF" ? "rgba(88,166,255,0.22)" : "rgba(224,179,84,0.24)";
      ctx.fill();
      ctx.restore();
    }

    function drawLensBody(ctx, cx, axisY, halfH, isConv, th) {
      ctx.save();
      const curve = isConv ? 13 : 11;
      ctx.beginPath();
      if (isConv) {
        ctx.moveTo(cx, axisY - halfH);
        ctx.quadraticCurveTo(cx + curve, axisY, cx, axisY + halfH);
        ctx.quadraticCurveTo(cx - curve, axisY, cx, axisY - halfH);
      } else {
        const edgeW = 9;
        ctx.moveTo(cx - edgeW, axisY - halfH);
        ctx.lineTo(cx + edgeW, axisY - halfH);
        ctx.quadraticCurveTo(cx + 2, axisY, cx + edgeW, axisY + halfH);
        ctx.lineTo(cx - edgeW, axisY + halfH);
        ctx.quadraticCurveTo(cx - 2, axisY, cx - edgeW, axisY - halfH);
      }
      ctx.closePath();
      ctx.fillStyle = th.isDark ? "rgba(88,166,255,0.16)" : "rgba(27,77,110,0.12)";
      ctx.fill();
      ctx.strokeStyle = th.blueCol;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Płaszczyzna główna
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, axisY - halfH - 8);
      ctx.lineTo(cx, axisY + halfH + 8);
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      if (stopped) return;
      const phys = computePhysics();
      syncOutputs(phys);
      const th = courseTheme();
      const mobile = canvas.getBoundingClientRect().width < 520;
      const fitted = fitCanvas(canvas, mobile ? 330 : 295);
      if (!fitted) return;
      const { ctx, w, h } = fitted;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

      const cx = w * 0.5;
      const axisY = h * 0.56;
      const maxSpanCm = 52;
      const pxPerCm = (w - 44) / (2 * maxSpanCm);
      const toPx = (sCm) => cx + sCm * pxPerCm;
      const lensHalfH = Math.min(h * 0.36, 98);

      // Siatka tła
      ctx.save();
      ctx.strokeStyle = th.gridCol;
      ctx.lineWidth = 1;
      for (let s = -48; s <= 48; s += 12) {
        const px = toPx(s);
        ctx.beginPath();
        ctx.moveTo(px, 28);
        ctx.lineTo(px, h - 20);
        ctx.stroke();
      }
      ctx.restore();

      // Etykieta górna trybu
      ctx.fillStyle = th.inkMuted;
      ctx.font = "600 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(
        phys.f > 0 ? "SOCZEWKA SKUPIAJĄCA (f > 0)" : "SOCZEWKA ROZPRASZAJĄCA (f < 0)",
        14,
        20
      );
      ctx.textAlign = "right";
      ctx.fillText("1 działka = 12 cm", w - 14, 20);

      // Oś optyczna + podziałka co 12 cm
      ctx.strokeStyle = th.inkSubtle;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(14, axisY);
      ctx.lineTo(w - 14, axisY);
      ctx.stroke();

      ctx.font = "10.5px Consolas, monospace";
      ctx.textAlign = "center";
      for (let s = -48; s <= 48; s += 12) {
        const px = toPx(s);
        ctx.beginPath();
        ctx.moveTo(px, axisY - 3);
        ctx.lineTo(px, axisY + 3);
        ctx.strokeStyle = th.inkSubtle;
        ctx.stroke();
        if (s !== 0) {
          ctx.fillStyle = th.inkSubtle;
          ctx.fillText(`${s}`, px, axisY + 15);
        }
      }

      // Ogniska F i F'
      const absF = phys.absF;
      const pts = [
        { s: -absF, lbl: phys.f > 0 ? "F" : "F\u2032" },
        { s: absF, lbl: phys.f > 0 ? "F\u2032" : "F" },
        { s: -2 * absF, lbl: "2F" },
        { s: 2 * absF, lbl: "2F\u2032" }
      ];
      pts.forEach((pt) => {
        if (Math.abs(pt.s) > maxSpanCm - 2) return;
        const px = toPx(pt.s);
        ctx.beginPath();
        ctx.arc(px, axisY, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = th.goldCol;
        ctx.fill();
        ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
        ctx.fillStyle = th.goldCol;
        ctx.fillText(pt.lbl, px, axisY + 28);
      });

      drawLensBody(ctx, cx, axisY, lensHalfH, phys.f > 0, th);

      // Obiekt po lewej stronie soczewki (sObj = -x)
      const hObj = Math.min(36, lensHalfH * 0.42);
      const xObj = toPx(-phys.x);
      const yObjTop = axisY - hObj;

      // Wysokość obrazu i zabezpieczenie przed wyjściem poza kadr przy dużym |m|
      let yImgPx = null;
      let hImgSigned = 0; // w px: ujemne = w górę (prosty), dodatnie = w dół (odwrócony)
      let rawScaleClamped = false;
      if (!phys.isFocus) {
        hImgSigned = phys.m < 0 ? hObj * Math.abs(phys.m) : -hObj * Math.abs(phys.m);
        yImgPx = toPx(phys.y);
      }

      // Konstrukcja promieni w układzie wsp. równania cienkiej soczewki
      const rayCol1 = th.goldCol;
      const rayCol2 = th.blueCol;
      const rayCol3 = th.greenCol;
      const uPulse = simState.viewMode === "anim" ? simState.phase : -1;

      function drawExtendedRay(xStart, yStart, xTarget, yTarget, col, toRightEdge = true) {
        const dx = xTarget - xStart;
        const dy = yTarget - yStart;
        if (Math.abs(dx) < 0.01) return;
        const xEnd = toRightEdge ? w - 14 : 14;
        const tEnd = (xEnd - xStart) / dx;
        const yEnd = yStart + dy * tEnd;
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(xStart, yStart);
        ctx.lineTo(xEnd, yEnd);
        ctx.stroke();
        ctx.restore();
        return { xEnd, yEnd };
      }

      // Promień 1: równoległy do osi -> przez ognisko
      ctx.save();
      ctx.strokeStyle = rayCol1;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(xObj, yObjTop);
      ctx.lineTo(cx, yObjTop);
      ctx.stroke();
      ctx.restore();
      if (uPulse >= 0) {
        const seg = uPulse < 0.45 ? uPulse / 0.45 : -1;
        if (seg >= 0) drawPulseOnLine(ctx, xObj, yObjTop, cx, yObjTop, seg, rayCol1);
      }

      if (phys.f > 0) {
        const fRightPx = toPx(absF);
        const end1 = drawExtendedRay(cx, yObjTop, fRightPx, axisY, rayCol1, true);
        if (uPulse >= 0.45 && end1) {
          drawPulseOnLine(ctx, cx, yObjTop, end1.xEnd, end1.yEnd, (uPulse - 0.45) / 0.55, rayCol1);
        }
      } else {
        // Rozpraszająca: załamany jak z lewego ogniska F' = -absF
        const fLeftPx = toPx(-absF);
        const slope1 = (yObjTop - axisY) / (cx - fLeftPx);
        const xEnd1 = w - 14;
        const yEnd1 = yObjTop + slope1 * (xEnd1 - cx);
        ctx.save();
        ctx.strokeStyle = rayCol1;
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(cx, yObjTop);
        ctx.lineTo(xEnd1, yEnd1);
        ctx.stroke();
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(cx, yObjTop);
        ctx.lineTo(fLeftPx, axisY);
        ctx.stroke();
        ctx.restore();
        if (uPulse >= 0.45) {
          drawPulseOnLine(ctx, cx, yObjTop, xEnd1, yEnd1, (uPulse - 0.45) / 0.55, rayCol1);
        }
      }

      // Promień 2: przez środek optyczny bez odchylenia
      const end2 = drawExtendedRay(xObj, yObjTop, cx, axisY, rayCol2, true);
      if (uPulse >= 0 && end2) {
        drawPulseOnLine(ctx, xObj, yObjTop, end2.xEnd, end2.yEnd, uPulse, rayCol2);
      }

      // Promień 3: przez ognisko przedmiotowe (gdy x != f)
      if (!phys.isFocus) {
        if (phys.f > 0) {
          const fLeftPx = toPx(-absF);
          const slope3 = (axisY - yObjTop) / (fLeftPx - xObj);
          const yHit3 = yObjTop + slope3 * (cx - xObj);
          if (Math.abs(yHit3 - axisY) <= h * 0.47) {
            ctx.save();
            ctx.strokeStyle = rayCol3;
            ctx.lineWidth = 1.35;
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.moveTo(xObj, yObjTop);
            ctx.lineTo(cx, yHit3);
            ctx.lineTo(w - 14, yHit3);
            ctx.stroke();
            if (phys.y < 0 && yImgPx >= 12) {
              // Przedłużenie wstecz w prawo/lewo do pozornego grotu
              ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.moveTo(cx, yHit3);
              ctx.lineTo(yImgPx, yHit3);
              ctx.stroke();
            }
            ctx.restore();
          }
        } else {
          // Rozpraszająca: celuje w prawe ognisko (+absF), po soczewce leci równolegle
          const fRightPx = toPx(absF);
          const slope3 = (axisY - yObjTop) / (fRightPx - xObj);
          const yHit3 = yObjTop + slope3 * (cx - xObj);
          ctx.save();
          ctx.strokeStyle = rayCol3;
          ctx.lineWidth = 1.35;
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.moveTo(xObj, yObjTop);
          ctx.lineTo(cx, yHit3);
          ctx.lineTo(w - 14, yHit3);
          ctx.stroke();
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(cx, yHit3);
          ctx.lineTo(fRightPx, axisY);
          ctx.moveTo(cx, yHit3);
          ctx.lineTo(yImgPx, yHit3);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Przedłużenia wstecz dla obrazu pozornego soczewki skupiającej (0 < x < f)
      if (!phys.isFocus && phys.y < 0 && phys.f > 0) {
        const yTipImg = axisY + hImgSigned;
        const clampedX = Math.max(18, yImgPx);
        const tRatio = (clampedX - cx) / (yImgPx - cx || -1);
        const clampedTipY = axisY + (yTipImg - axisY) * Math.min(1, tRatio);
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = rayCol1;
        ctx.beginPath();
        ctx.moveTo(cx, yObjTop);
        ctx.lineTo(clampedX, clampedTipY);
        ctx.stroke();
        ctx.strokeStyle = rayCol2;
        ctx.beginPath();
        ctx.moveTo(cx, axisY);
        ctx.lineTo(clampedX, clampedTipY);
        ctx.stroke();
        ctx.restore();
      }

      // Strzałka przedmiotu
      drawArrow(ctx, xObj, axisY, xObj, yObjTop, th.blueCol, 3);
      ctx.font = "700 11.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineJoin = "round";
      ctx.strokeStyle = th.surfaceBg;
      ctx.lineWidth = 4;
      ctx.strokeText("Przedmiot", xObj, yObjTop - 10);
      ctx.fillStyle = th.blueCol;
      ctx.fillText("Przedmiot", xObj, yObjTop - 10);

      // Obraz lub informacja o ognisku / wykroczeniu poza skalę
      if (phys.isFocus) {
        ctx.save();
        ctx.fillStyle = th.heatCol;
        ctx.font = "700 12px Segoe UI, system-ui, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText("Promienie równoległe (obraz w \u221E)", w - 18, 44);
        ctx.restore();
      } else if (Math.abs(phys.y) <= maxSpanCm - 2) {
        const maxDrawH = hImgSigned > 0 ? h - axisY - 22 : axisY - 28;
        let drawH = hImgSigned;
        if (Math.abs(hImgSigned) > maxDrawH) {
          drawH = (hImgSigned > 0 ? 1 : -1) * maxDrawH;
          rawScaleClamped = true;
        }
        const yTip = axisY + drawH;

        // Subtelny ekran przy obrazie rzeczywistym
        if (phys.y > 0) {
          ctx.save();
          ctx.strokeStyle = th.lineSep;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(yImgPx + 4, Math.min(axisY, yTip) - 8);
          ctx.lineTo(yImgPx + 4, Math.max(axisY, yTip) + 8);
          ctx.stroke();
          ctx.restore();
        }

        drawArrow(
          ctx,
          yImgPx,
          axisY,
          yImgPx,
          yTip,
          th.heatCol,
          2.8,
          phys.y < 0 ? [5, 3] : null
        );
        ctx.font = "700 11.5px Segoe UI, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.lineJoin = "round";
        const lblY = drawH > 0 ? yTip + 14 : yTip - 9;
        const imgLbl = phys.y < 0 ? "Obraz pozorny" : rawScaleClamped ? "Obraz (pomniejszony)" : "Obraz";
        ctx.strokeStyle = th.surfaceBg;
        ctx.lineWidth = 4;
        ctx.strokeText(imgLbl, yImgPx, lblY);
        ctx.fillStyle = th.heatCol;
        ctx.fillText(imgLbl, yImgPx, lblY);
      } else {
        const onRight = phys.y > 0;
        const badgeX = onRight ? w - 18 : 18;
        ctx.fillStyle = th.heatCol;
        ctx.font = "700 11.5px Segoe UI, system-ui, sans-serif";
        ctx.textAlign = onRight ? "right" : "left";
        ctx.fillText(
          `Obraz poza kadrem: y = ${fmtSignedPl(phys.y, 1, true)} cm`,
          badgeX,
          44
        );
      }
    }

    function tick(ts) {
      if (stopped) return;
      if (lastTs == null) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (simState.viewMode === "anim" && simState.playing) {
        simState.phase = (simState.phase + dt * 0.42) % 1;
        draw();
      }
      rafId = requestAnimationFrame(tick);
    }

    function applyPreset(name) {
      if (name === "real") {
        simState.lensType = "conv";
        fInput.value = "12";
        xInput.value = "18";
      } else if (name === "focus") {
        simState.lensType = "conv";
        fInput.value = "12";
        xInput.value = "12";
      } else if (name === "virtual") {
        simState.lensType = "conv";
        fInput.value = "12";
        xInput.value = "6";
      } else if (name === "div") {
        simState.lensType = "div";
        fInput.value = "12";
        xInput.value = "18";
      }
      draw();
    }

    lensBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        simState.lensType = btn.dataset.lens;
        draw();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    });

    [xInput, fInput].forEach((inp) => inp.addEventListener("input", draw));

    // Przeciąganie przedmiotu po osi optycznej
    function updateFromPointer(e) {
      const rect = canvas.getBoundingClientRect();
      const pxPerCm = (rect.width - 44) / 104;
      const cx = rect.width * 0.5;
      const xCm = Math.round((cx - (e.clientX - rect.left)) / pxPerCm);
      xInput.value = String(Math.max(4, Math.min(42, xCm)));
      draw();
    }

    canvas.style.cursor = "ew-resize";
    canvas.addEventListener("pointerdown", (e) => {
      simState.dragging = true;
      canvas.setPointerCapture(e.pointerId);
      updateFromPointer(e);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (simState.dragging) updateFromPointer(e);
    });
    canvas.addEventListener("pointerup", (e) => {
      if (simState.dragging) {
        simState.dragging = false;
        if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      }
    });

    bindModeControls(
      root,
      simState,
      () => draw(),
      () => {
        simState.viewMode = "anim";
        simState.playing = true;
        simState.phase = 0.2;
        applyPreset("real");
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(tick);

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
     2. FA02 — Zjawisko fotoelektryczne zewnętrzne + wykres Ek,max(f)
     =================================================================== */
  function mountPhotoelectricSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Doświadczenie · Fizyka atomowa</p>
            <h3 class="sim-title">Fotoefekt zewnętrzny i próg emisji</h3>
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
          <canvas class="sim-canvas" role="img" aria-label="Symulacja fotokomórki i wykres zależności maksymalnej energii kinetycznej fotoelektronów od częstotliwości"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Częstotliwość światła <i>f</i> <b class="mono" data-value="freq" aria-hidden="true"></b></span>
            <input type="range" min="3.0" max="13.0" step="0.1" value="8.0" data-param="freq">
          </label>
          <label class="sim-range-wrap">
            <span>Natężenie światła <i>I</i> <b class="mono" data-value="intensity" aria-hidden="true"></b></span>
            <input type="range" min="10" max="100" step="10" value="60" data-param="intensity">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Praca wyjścia katody">
          <button type="button" class="sim-preset" data-metal="2.20" data-name="Cez / potas" aria-pressed="true">Cez / potas (2,20 eV)</button>
          <button type="button" class="sim-preset" data-metal="2.30" data-name="Sód" aria-pressed="false">Sód (2,30 eV)</button>
          <button type="button" class="sim-preset" data-metal="4.30" data-name="Cynk" aria-pressed="false">Cynk (4,30 eV)</button>
        </div>
        <div class="sim-presets" role="group" aria-label="Przypadki kontrolne">
          <button type="button" class="sim-preset" data-preset="lesson" aria-pressed="true">Przykład z lekcji (8,0 · 10¹⁴ Hz)</button>
          <button type="button" class="sim-preset" data-preset="below" aria-pressed="false">Poniżej progu (4,5 · 10¹⁴ Hz, 100%)</button>
          <button type="button" class="sim-preset" data-preset="bright" aria-pressed="false">Większe natężenie (100%)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Energia fotonu <i>hf</i></span><strong class="mono" data-result="photon"></strong></div>
          <div><span>Próg emisji <i>f</i><sub>0</sub></span><strong class="mono" data-result="threshold"></strong></div>
          <div><span><i>E</i><sub>k,max</sub></span><strong class="mono" data-result="ek"></strong></div>
          <div><span>Względna emisja</span><strong class="mono" data-result="emission"></strong></div>
        </div>
        <p class="sim-hint">Poniżej progu <i>f</i><sub>0</sub> = <i>W</i>/<i>h</i> żaden foton nie wybija elektronu niezależnie od natężenia. Powyżej progu większe natężenie zwiększa liczbę wybijanych <span class="sim-ink-blue">fotoelektronów</span>, lecz ich maksymalna energia <span class="sim-ink-heat"><i>E</i><sub>k,max</sub> = <i>hf</i> − <i>W</i></span> zależy wyłącznie od częstotliwości.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const freqInput = root.querySelector('[data-param="freq"]');
    const intInput = root.querySelector('[data-param="intensity"]');
    const freqOut = root.querySelector('[data-value="freq"]');
    const intOut = root.querySelector('[data-value="intensity"]');
    const metalBtns = [...root.querySelectorAll("[data-metal]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outPhoton = root.querySelector('[data-result="photon"]');
    const outThreshold = root.querySelector('[data-result="threshold"]');
    const outEk = root.querySelector('[data-result="ek"]');
    const outEmission = root.querySelector('[data-result="emission"]');

    const simState = {
      workFunc: 2.20,
      metalName: "Cez / potas",
      viewMode: "anim",
      playing: true,
      clock: 0
    };
    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function photonColor(f14, isDark) {
      if (f14 < 4.3) return isDark ? "#D9534F" : "#A82B2B";
      if (f14 < 5.0) return isDark ? "#F07152" : "#D14924";
      if (f14 < 5.7) return isDark ? "#9ED45A" : "#5F9622";
      if (f14 < 6.7) return isDark ? "#58A6FF" : "#1F6FC4";
      if (f14 < 7.6) return isDark ? "#A37BF7" : "#6740C2";
      return isDark ? "#B794FF" : "#6E3EC7";
    }

    function spectralBandLabel(f14) {
      if (f14 < 4.0) return "podczerwień (IR)";
      if (f14 <= 7.5) return `${fmtPl(C_14 / f14, 0)} nm (widzialne)`;
      return `${fmtPl(C_14 / f14, 0)} nm (nadfiolet (UV))`;
    }

    function computePhysics() {
      const f14 = Number(freqInput.value);
      const intensity = Number(intInput.value);
      const W = simState.workFunc;
      const ePhoton = H_EV14 * f14;
      const f0 = W / H_EV14;
      const emits = ePhoton > W + 1e-6;
      const ek = emits ? ePhoton - W : 0;
      const emissionPct = emits ? intensity : 0;
      return { f14, intensity, W, ePhoton, f0, emits, ek, emissionPct };
    }

    function syncOutputs(phys) {
      freqOut.textContent = `${fmtPl(phys.f14, 1)} \u00B7 10\u00B9\u2074 Hz`;
      freqInput.setAttribute("aria-valuetext", `${fmtPl(phys.f14, 1)} razy 10 do 14 herca`);
      intOut.textContent = `${fmtPl(phys.intensity, 0)}%`;
      intInput.setAttribute("aria-valuetext", `${fmtPl(phys.intensity, 0)} procent`);

      metalBtns.forEach((b) =>
        b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.metal) - phys.W) < 0.01))
      );

      outPhoton.textContent = `${fmtPl(phys.ePhoton, 2)} eV`;
      outThreshold.textContent = `${fmtPl(phys.f0, 2)} \u00B7 10\u00B9\u2074 Hz`;
      outEk.textContent = `${fmtPl(phys.ek, 2)} eV`;
      outEmission.textContent = phys.emits ? `${fmtPl(phys.emissionPct, 0)}%` : "0% (brak emisji)";

      const activePreset =
        Math.abs(phys.W - 2.2) < 0.01 && Math.abs(phys.f14 - 8.0) < 0.05 && phys.intensity === 60 ? "lesson" :
        Math.abs(phys.W - 2.2) < 0.01 && Math.abs(phys.f14 - 4.5) < 0.05 && phys.intensity === 100 ? "below" :
        Math.abs(phys.W - 2.2) < 0.01 && Math.abs(phys.f14 - 8.0) < 0.05 && phys.intensity === 100 ? "bright" : "";
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === activePreset)));
    }

    function drawPhotocellPanel(ctx, x0, y0, pw, ph, phys, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("FOTOKOMÓRKA (KATODA K \u2192 ANODA A)", x0 + 8, y0 + 16);

      const tubeX = x0 + 18;
      const tubeY = y0 + 38;
      const tubeW = pw - 36;
      const tubeH = ph - 98;

      // Bańka fotokomórki
      ctx.fillStyle = th.plateBg;
      ctx.beginPath();
      ctx.roundRect(tubeX, tubeY, tubeW, tubeH, 16);
      ctx.fill();
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Katoda po lewej (wygięta płytka)
      const cathX = tubeX + 26;
      const anX = tubeX + tubeW - 26;
      const midY = tubeY + tubeH * 0.52;

      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cathX, tubeY + 26);
      ctx.quadraticCurveTo(cathX - 8, midY, cathX, tubeY + tubeH - 26);
      ctx.stroke();

      // Anoda po prawej
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(anX, tubeY + 34);
      ctx.lineTo(anX, tubeY + tubeH - 34);
      ctx.stroke();

      ctx.font = "700 11.5px Segoe UI, system-ui, sans-serif";
      ctx.fillStyle = th.inkMain;
      ctx.textAlign = "center";
      ctx.fillText("K", cathX, tubeY + 18);
      ctx.fillText("A", anX, tubeY + 18);

      // Obwód zewnętrzny z mikroamperomierzem u dołu
      const meterX = tubeX + tubeW * 0.5;
      const meterY = tubeY + tubeH + 17;
      ctx.strokeStyle = th.inkSubtle;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cathX, tubeY + tubeH);
      ctx.lineTo(cathX, meterY);
      ctx.lineTo(meterX - 15, meterY);
      ctx.moveTo(meterX + 15, meterY);
      ctx.lineTo(anX, meterY);
      ctx.lineTo(anX, tubeY + tubeH);
      ctx.stroke();

      // Tarcza miernika
      ctx.beginPath();
      ctx.arc(meterX, meterY, 14, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg;
      ctx.fill();
      ctx.strokeStyle = phys.emits ? th.blueCol : th.inkSubtle;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      const ang = -Math.PI * 0.8 + (phys.emissionPct / 100) * Math.PI * 0.7;
      drawArrow(
        ctx,
        meterX,
        meterY + 3,
        meterX + 10 * Math.cos(ang),
        meterY + 3 + 10 * Math.sin(ang),
        phys.emits ? th.heatCol : th.inkSubtle,
        1.6
      );
      ctx.font = "600 10.5px Segoe UI, system-ui, sans-serif";
      ctx.fillStyle = th.inkMuted;
      ctx.textAlign = "left";
      ctx.fillText(`katoda: ${simState.metalName} (${fmtPl(phys.W, 2)} eV)`, cathX + 4, meterY + 26);
      ctx.textAlign = "right";
      ctx.fillText(phys.emits ? `prąd ~ ${fmtPl(phys.emissionPct, 0)}%` : "brak fotoprądu", anX - 4, meterY + 26);

      // Wiązka padających fotonów (ukośnie na katodę z góry po prawej)
      const lightCol = photonColor(phys.f14, th.isDark);
      const beamN = simState.viewMode === "anim" ? Math.max(2, Math.round(phys.intensity / 18)) : 3;

      for (let i = 0; i < beamN; i++) {
        const yTarget = tubeY + 38 + ((tubeH - 76) * (i + 0.5)) / beamN;
        const xStart = cathX + 95;
        const yStart = yTarget - 32;
        if (simState.viewMode === "anim") {
          const u = (simState.clock * 1.15 + i * (1 / beamN)) % 1;
          const px = xStart + (cathX - xStart) * u;
          const py = yStart + (yTarget - yStart) * u;
          ctx.strokeStyle = lightCol;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let s = 0; s <= 18; s++) {
            const k = s / 18;
            const wx = px - 14 * (1 - k) * ((cathX - xStart) / 100);
            const wy = py - 14 * (1 - k) * ((yTarget - yStart) / 100) + Math.sin(k * Math.PI * 3) * 3;
            if (s === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(px, py, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = lightCol;
          ctx.fill();
        } else {
          drawArrow(ctx, xStart, yStart, cathX + 5, yTarget, lightCol, 1.7, phys.f14 < 4.3 ? [4, 3] : null);
        }
      }

      // Etykieta wiązki światła
      ctx.fillStyle = lightCol;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`fotony hf = ${fmtPl(phys.ePhoton, 2)} eV · ${spectralBandLabel(phys.f14)}`, tubeX + tubeW - 10, tubeY + tubeH - 10);

      // Fotoelektrony (tylko gdy f > f0!)
      if (phys.emits) {
        const speedNorm = 0.45 + 0.75 * Math.sqrt(phys.ek / 3.5);
        const eCount = simState.viewMode === "anim" ? Math.max(2, Math.round(phys.intensity / 15)) : 3;
        for (let i = 0; i < eCount; i++) {
          const yBase = tubeY + 38 + ((tubeH - 82) * (i + 0.5)) / eCount;
          if (simState.viewMode === "anim") {
            const u = (simState.clock * speedNorm + i * (1 / eCount)) % 1;
            const ex = cathX + 6 + (anX - cathX - 12) * u;
            const ey = yBase + Math.sin(u * Math.PI * 2 + i) * 3;
            ctx.beginPath();
            ctx.arc(ex, ey, 4, 0, Math.PI * 2);
            ctx.fillStyle = th.blueCol;
            ctx.fill();
            drawArrow(ctx, ex, ey, ex + 10 * speedNorm, ey, th.blueCol, 1.3);
          } else {
            const ex = cathX + 28 + i * 18;
            drawArrow(ctx, ex, yBase, ex + 36 * speedNorm, yBase, th.blueCol, 1.8);
            ctx.beginPath();
            ctx.arc(ex, yBase, 3.8, 0, Math.PI * 2);
            ctx.fillStyle = th.blueCol;
            ctx.fill();
          }
        }
        ctx.fillStyle = th.blueCol;
        ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("fotoelektrony e\u207B", (cathX + anX) * 0.5, tubeY + 26);
      } else {
        ctx.fillStyle = th.inkMuted;
        ctx.font = "700 11.5px Segoe UI, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("hf \u2264 W: brak emisji elektronów", (cathX + anX) * 0.5, midY + 4);
      }
      ctx.restore();
    }

    function drawGraphPanel(ctx, x0, y0, pw, ph, phys, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("WYKRES E\u2096,max(f) = hf \u2212 W", x0 + 8, y0 + 16);

      const gx = x0 + 44;
      const gy = y0 + 30;
      const gw = pw - 58;
      const gh = ph - 68;
      drawGrid(ctx, gx, gy, gw, gh, 6, 4, th.p);

      const fMin = 2.0;
      const fMax = 14.0;
      const eMax = 4.0;
      const toX = (f) => gx + ((f - fMin) / (fMax - fMin)) * gw;
      const toY = (e) => gy + gh - (e / eMax) * gh;

      // Osie i podziałki
      ctx.font = "10.5px Consolas, monospace";
      ctx.fillStyle = th.inkMuted;
      ctx.textAlign = "center";
      for (let f = 2; f <= 14; f += 2) {
        ctx.fillText(`${f}`, toX(f), gy + gh + 14);
      }
      ctx.fillText("Częstotliwość f [\u00B7 10\u00B9\u2074 Hz]", gx + gw * 0.5, gy + gh + 30);

      ctx.textAlign = "right";
      for (let e = 0; e <= 4; e += 1) {
        ctx.fillText(`${e}`, gx - 6, toY(e) + 3.5);
      }
      ctx.save();
      ctx.translate(x0 + 14, gy + gh * 0.5);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.font = "600 11px Segoe UI, system-ui, sans-serif";
      ctx.fillText("E\u2096,max [eV]", 0, 0);
      ctx.restore();

      // Prosta modelu Ek,max(f) powyżej f0
      const f0Clipped = Math.max(fMin, phys.f0);
      const eAtMax = Math.max(0, H_EV14 * fMax - phys.W);
      let xEnd = toX(fMax);
      let yEnd = toY(eAtMax);
      if (eAtMax > eMax) {
        const fCrossTop = (eMax + phys.W) / H_EV14;
        xEnd = toX(fCrossTop);
        yEnd = toY(eMax);
      }
      if (f0Clipped < fMax) {
        ctx.strokeStyle = th.blueCol;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(toX(f0Clipped), toY(0));
        ctx.lineTo(xEnd, yEnd);
        ctx.stroke();
      }

      // Próg f0 na osi X
      if (phys.f0 >= fMin && phys.f0 <= fMax) {
        const fx0 = toX(phys.f0);
        ctx.beginPath();
        ctx.arc(fx0, toY(0), 4.2, 0, Math.PI * 2);
        ctx.fillStyle = th.goldCol;
        ctx.fill();
        ctx.fillStyle = th.goldCol;
        ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`f\u2080=${fmtPl(phys.f0, 1)}`, fx0, toY(0) - 9);
      }

      // Punkt bieżącego pomiaru (f, Ek)
      const px = toX(phys.f14);
      const py = toY(Math.min(eMax, phys.ek));
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = th.heatCol;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px, toY(0));
      ctx.lineTo(px, py);
      ctx.lineTo(gx, py);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(px, py, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = th.heatCol;
      ctx.fill();
      ctx.strokeStyle = th.surfaceBg;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = th.heatCol;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      if (phys.emits) {
        ctx.textAlign = "right";
        const lblX = Math.max(gx + 64, px - 9);
        const lblY = Math.max(gy + 16, py - 9);
        ctx.fillText(`U\u2095 = ${fmtPl(phys.ek, 2)} V`, lblX, lblY);
      } else {
        ctx.textAlign = "center";
        const lblX = Math.max(gx + 38, Math.min(gx + gw - 38, px));
        ctx.fillText("brak emisji", lblX, toY(0) - 28);
      }
      ctx.restore();
    }

    function draw() {
      if (stopped) return;
      const phys = computePhysics();
      syncOutputs(phys);
      const th = courseTheme();
      const rect = canvas.getBoundingClientRect();
      const stacked = rect.width < 560;
      const fitted = fitCanvas(canvas, stacked ? 470 : 305);
      if (!fitted) return;
      const { ctx, w, h } = fitted;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

      if (stacked) {
        const hTop = h * 0.52;
        drawPhotocellPanel(ctx, 8, 8, w - 16, hTop - 8, phys, th);
        drawGraphPanel(ctx, 8, hTop + 4, w - 16, h - hTop - 12, phys, th);
      } else {
        const wLeft = w * 0.53;
        drawPhotocellPanel(ctx, 8, 8, wLeft - 10, h - 16, phys, th);
        drawGraphPanel(ctx, wLeft + 4, 8, w - wLeft - 12, h - 16, phys, th);
      }
    }

    function tick(ts) {
      if (stopped) return;
      if (lastTs == null) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (simState.viewMode === "anim" && simState.playing) {
        simState.clock += dt;
        draw();
      }
      rafId = requestAnimationFrame(tick);
    }

    function applyPreset(name) {
      if (name === "lesson") {
        simState.workFunc = 2.20;
        simState.metalName = "Cez / potas";
        freqInput.value = "8.0";
        intInput.value = "60";
      } else if (name === "below") {
        simState.workFunc = 2.20;
        simState.metalName = "Cez / potas";
        freqInput.value = "4.5";
        intInput.value = "100";
      } else if (name === "bright") {
        simState.workFunc = 2.20;
        simState.metalName = "Cez / potas";
        freqInput.value = "8.0";
        intInput.value = "100";
      }
      draw();
    }

    metalBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        simState.workFunc = Number(btn.dataset.metal);
        simState.metalName = btn.dataset.name;
        draw();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    });

    [freqInput, intInput].forEach((inp) => inp.addEventListener("input", draw));

    bindModeControls(
      root,
      simState,
      () => draw(),
      () => {
        simState.viewMode = "anim";
        simState.playing = true;
        simState.clock = 0;
        applyPreset("lesson");
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(tick);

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
     3. M4 — Zderzenia sprężyste i niesprężyste + bilans pędu i Ek
     =================================================================== */
  function mountCollisionSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Doświadczenie · Mechanika</p>
            <h3 class="sim-title">Zderzenia wózków: pęd i energia kinetyczna</h3>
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
          <canvas class="sim-canvas" role="img" aria-label="Symulacja zderzenia dwóch wózków z wykresami bilansu pędu i energii kinetycznej"></canvas>
        </div>
        <div class="sim-presets" role="group" aria-label="Typ zderzenia">
          <button type="button" class="sim-preset" data-ctype="inelastic" aria-pressed="true">Niesprężyste (łączenie)</button>
          <button type="button" class="sim-preset" data-ctype="elastic" aria-pressed="false">Sprężyste</button>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Masa wózka A <i>m</i><sub>1</sub> <b class="mono" data-value="m1" aria-hidden="true"></b></span>
            <input type="range" min="1" max="6" step="0.5" value="2" data-param="m1">
          </label>
          <label class="sim-range-wrap">
            <span>Prędkość przed <i>v</i><sub>1</sub> <b class="mono" data-value="v1" aria-hidden="true"></b></span>
            <input type="range" min="-6" max="6" step="0.5" value="6" data-param="v1">
          </label>
          <label class="sim-range-wrap">
            <span>Masa wózka B <i>m</i><sub>2</sub> <b class="mono" data-value="m2" aria-hidden="true"></b></span>
            <input type="range" min="1" max="6" step="0.5" value="4" data-param="m2">
          </label>
          <label class="sim-range-wrap">
            <span>Prędkość przed <i>v</i><sub>2</sub> <b class="mono" data-value="v2" aria-hidden="true"></b></span>
            <input type="range" min="-6" max="6" step="0.5" value="-3" data-param="v2">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Przykłady z lekcji">
          <button type="button" class="sim-preset" data-preset="lesson-stop" aria-pressed="true">Z lekcji: p = 0, łączenie</button>
          <button type="button" class="sim-preset" data-preset="elastic-zero" aria-pressed="false">Te same wózki, sprężyste</button>
          <button type="button" class="sim-preset" data-preset="elastic-swap" aria-pressed="false">Równe masy, sprężyste</button>
          <button type="button" class="sim-preset" data-preset="inelastic-rest" aria-pressed="false">3 kg + 1 kg w spoczynku</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Pęd całkowity przed</span><strong class="mono" data-result="p-before"></strong></div>
          <div><span>Pęd całkowity po</span><strong class="mono" data-result="p-after"></strong></div>
          <div><span><i>E</i><sub>k</sub> przed</span><strong class="mono" data-result="ek-before"></strong></div>
          <div><span><i>E</i><sub>k</sub> po</span><strong class="mono" data-result="ek-after"></strong></div>
        </div>
        <p class="sim-hint">Bez zewnętrznego popędu całkowity pęd <i>m</i><sub>1</sub><i>v</i><sub>1</sub> + <i>m</i><sub>2</sub><i>v</i><sub>2</sub> jest zawsze zachowany. W zderzeniu sprężystym zachowana jest także <span class="sim-ink-blue">energia kinetyczna</span>, natomiast przy połączeniu wózków część energii przechodzi w <span class="sim-ink-heat">energię wewnętrzną</span>.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const inputs = {
      m1: root.querySelector('[data-param="m1"]'),
      v1: root.querySelector('[data-param="v1"]'),
      m2: root.querySelector('[data-param="m2"]'),
      v2: root.querySelector('[data-param="v2"]')
    };
    const outs = {
      m1: root.querySelector('[data-value="m1"]'),
      v1: root.querySelector('[data-value="v1"]'),
      m2: root.querySelector('[data-value="m2"]'),
      v2: root.querySelector('[data-value="v2"]')
    };
    const ctypeBtns = [...root.querySelectorAll("[data-ctype]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outPBefore = root.querySelector('[data-result="p-before"]');
    const outPAfter = root.querySelector('[data-result="p-after"]');
    const outEkBefore = root.querySelector('[data-result="ek-before"]');
    const outEkAfter = root.querySelector('[data-result="ek-after"]');

    const simState = {
      ctype: "inelastic",
      viewMode: "anim",
      playing: true,
      phase: 0.25 // 0..0.5 przed zderzeniem, 0.5..1.0 po zderzeniu
    };
    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const m1 = Number(inputs.m1.value);
      const v1 = Number(inputs.v1.value);
      const m2 = Number(inputs.m2.value);
      const v2 = Number(inputs.v2.value);

      const p1Before = m1 * v1;
      const p2Before = m2 * v2;
      const pBefore = p1Before + p2Before;
      const ekBefore = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;

      const collides = v1 > v2 + 1e-6;
      let v1After = v1;
      let v2After = v2;
      if (collides) {
        if (simState.ctype === "inelastic") {
          const vCommon = pBefore / (m1 + m2);
          v1After = vCommon;
          v2After = vCommon;
        } else {
          v1After = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
          v2After = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);
        }
      }
      const p1After = m1 * v1After;
      const p2After = m2 * v2After;
      const pAfter = p1After + p2After;
      const ekAfter = 0.5 * m1 * v1After * v1After + 0.5 * m2 * v2After * v2After;

      return {
        m1, v1, m2, v2,
        p1Before, p2Before, pBefore, ekBefore,
        collides, v1After, v2After, p1After, p2After, pAfter, ekAfter
      };
    }

    function syncOutputs(phys) {
      outs.m1.textContent = `${fmtPl(phys.m1, 1)} kg`;
      inputs.m1.setAttribute("aria-valuetext", `${fmtPl(phys.m1, 1)} kilograma`);
      outs.m2.textContent = `${fmtPl(phys.m2, 1)} kg`;
      inputs.m2.setAttribute("aria-valuetext", `${fmtPl(phys.m2, 1)} kilograma`);
      outs.v1.textContent = `${fmtSignedPl(phys.v1, 1, true)} m/s`;
      inputs.v1.setAttribute("aria-valuetext", `${fmtSignedPl(phys.v1, 1, true)} metra na sekundę`);
      outs.v2.textContent = `${fmtSignedPl(phys.v2, 1, true)} m/s`;
      inputs.v2.setAttribute("aria-valuetext", `${fmtSignedPl(phys.v2, 1, true)} metra na sekundę`);

      ctypeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ctype === simState.ctype)));
      outPBefore.textContent = `${fmtSignedPl(phys.pBefore, 1, false)} kg\u00B7m/s`;
      outPAfter.textContent = `${fmtSignedPl(phys.pAfter, 1, false)} kg\u00B7m/s`;
      outEkBefore.textContent = `${fmtPl(phys.ekBefore, 1)} J`;
      outEkAfter.textContent = `${fmtPl(phys.ekAfter, 1)} J`;

      const eq = (a, b) => Math.abs(a - b) < 0.05;
      const activePreset =
        simState.ctype === "inelastic" && eq(phys.m1, 2) && eq(phys.v1, 6) && eq(phys.m2, 4) && eq(phys.v2, -3) ? "lesson-stop" :
        simState.ctype === "elastic" && eq(phys.m1, 2) && eq(phys.v1, 6) && eq(phys.m2, 4) && eq(phys.v2, -3) ? "elastic-zero" :
        simState.ctype === "elastic" && eq(phys.m1, 2) && eq(phys.v1, 4) && eq(phys.m2, 2) && eq(phys.v2, 0) ? "elastic-swap" :
        simState.ctype === "inelastic" && eq(phys.m1, 3) && eq(phys.v1, 4) && eq(phys.m2, 1) && eq(phys.v2, 0) ? "inelastic-rest" : "";
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === activePreset)));
    }

    function drawCart(ctx, cx, trackY, wCart, hCart, label, mass, vel, col, th, alpha = 1) {
      ctx.save();
      ctx.globalAlpha = alpha;
      const top = trackY - hCart - 5;
      const x = cx - wCart * 0.5;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(x, top, wCart, hCart, 4);
      ctx.fill();
      ctx.strokeStyle = th.surfaceBg;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Kółka
      ctx.fillStyle = th.inkMain;
      ctx.beginPath();
      ctx.arc(x + 9, trackY - 3, 3.3, 0, Math.PI * 2);
      ctx.arc(x + wCart - 9, trackY - 3, 3.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${label}: ${fmtPl(mass, 1)} kg`, cx, top + hCart * 0.62);

      // Wektor prędkości nad wózkiem
      const vLen = vel * 9;
      if (Math.abs(vel) >= 0.05) {
        drawArrow(ctx, cx, top - 11, cx + vLen, top - 11, col, 2.2);
      }
      ctx.fillStyle = col;
      ctx.font = "700 10.5px Consolas, monospace";
      ctx.fillText(`${fmtSignedPl(vel, 1, true)} m/s`, cx, top - 18);
      ctx.restore();
    }

    function drawMomentumChart(ctx, x0, y0, cw, ch, phys, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("BILANS PĘDU [kg\u00B7m/s]", x0, y0 + 14);

      const gx = x0 + 6;
      const gy = y0 + 24;
      const gw = cw - 12;
      const gh = ch - 52;
      const midY = gy + gh * 0.5;

      const maxAbs = Math.max(
        6,
        Math.abs(phys.p1Before),
        Math.abs(phys.p2Before),
        Math.abs(phys.pBefore),
        Math.abs(phys.pAfter)
      );
      const scale = (gh * 0.35) / maxAbs;

      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, midY);
      ctx.lineTo(gx + gw, midY);
      ctx.stroke();

      const afterMode = simState.viewMode === "static" || simState.phase >= 0.5;
      const p1Show = afterMode ? phys.p1After : phys.p1Before;
      const p2Show = afterMode ? phys.p2After : phys.p2Before;
      const bars = [
        { lbl: afterMode ? "p\u2081\u2032" : "p\u2081", val: p1Show, col: th.blueCol },
        { lbl: afterMode ? "p\u2082\u2032" : "p\u2082", val: p2Show, col: th.heatCol },
        { lbl: "\u03A3p przed", val: phys.pBefore, col: th.goldCol },
        { lbl: "\u03A3p po", val: phys.pAfter, col: th.greenCol }
      ];
      const slot = gw / bars.length;
      const bw = Math.min(34, slot * 0.55);
      bars.forEach((b, idx) => {
        const bx = gx + slot * (idx + 0.5) - bw * 0.5;
        const bh = b.val * scale;
        ctx.fillStyle = b.col;
        if (Math.abs(bh) < 1.5) {
          ctx.fillRect(bx, midY - 1, bw, 2);
        } else if (bh > 0) {
          ctx.fillRect(bx, midY - bh, bw, bh);
        } else {
          ctx.fillRect(bx, midY, bw, -bh);
        }
        ctx.font = "700 10px Consolas, monospace";
        ctx.fillStyle = th.inkMain;
        ctx.textAlign = "center";
        const valY = bh >= 0 ? midY - Math.max(0, bh) - 5 : midY - bh + 12;
        ctx.fillText(fmtSignedPl(b.val, 1, false), bx + bw * 0.5, valY);
        ctx.font = "600 10.5px Segoe UI, system-ui, sans-serif";
        ctx.fillStyle = th.inkMuted;
        ctx.fillText(b.lbl, bx + bw * 0.5, gy + gh + 14);
      });
      ctx.restore();
    }

    function drawEnergyChart(ctx, x0, y0, cw, ch, phys, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("ENERGIA KINETYCZNA [J]", x0, y0 + 14);

      const gx = x0 + 6;
      const gy = y0 + 26;
      const gw = cw - 12;
      const gh = ch - 48;
      const baseY = gy + gh;

      const maxE = Math.max(10, phys.ekBefore, phys.ekAfter);
      const scale = (gh * 0.8) / maxE;

      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, baseY);
      ctx.lineTo(gx + gw, baseY);
      ctx.stroke();

      const loss = Math.max(0, phys.ekBefore - phys.ekAfter);
      const bw = Math.min(48, gw * 0.2);

      // Słupki: Ek przed | Ek po | ΔE_wew (jeśli strata > 0)
      const xPre = gx + gw * 0.22 - bw * 0.5;
      const hPre = phys.ekBefore * scale;
      ctx.fillStyle = th.blueCol;
      ctx.fillRect(xPre, baseY - hPre, bw, hPre);
      ctx.fillStyle = th.inkMain;
      ctx.font = "700 10.5px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${fmtPl(phys.ekBefore, 1)} J`, xPre + bw * 0.5, baseY - hPre - 5);
      ctx.font = "600 10.5px Segoe UI, system-ui, sans-serif";
      ctx.fillStyle = th.inkMuted;
      ctx.fillText("E\u2096 przed", xPre + bw * 0.5, baseY + 14);

      const xPost = gx + gw * 0.52 - bw * 0.5;
      const hPost = phys.ekAfter * scale;
      ctx.fillStyle = th.greenCol;
      ctx.fillRect(xPost, baseY - Math.max(2, hPost), bw, Math.max(2, hPost));
      ctx.fillStyle = th.inkMain;
      ctx.font = "700 10.5px Consolas, monospace";
      ctx.fillText(`${fmtPl(phys.ekAfter, 1)} J`, xPost + bw * 0.5, baseY - hPost - 5);
      ctx.font = "600 10.5px Segoe UI, system-ui, sans-serif";
      ctx.fillStyle = th.inkMuted;
      ctx.fillText("E\u2096 po", xPost + bw * 0.5, baseY + 14);

      const xLoss = gx + gw * 0.82 - bw * 0.5;
      const hLoss = loss * scale;
      ctx.fillStyle = loss > 0.05 ? th.heatCol : th.plateBg;
      ctx.fillRect(xLoss, baseY - Math.max(2, hLoss), bw, Math.max(2, hLoss));
      ctx.fillStyle = loss > 0.05 ? th.heatCol : th.inkMuted;
      ctx.font = "700 10.5px Consolas, monospace";
      ctx.fillText(`${fmtPl(loss, 1)} J`, xLoss + bw * 0.5, baseY - hLoss - 5);
      ctx.font = "600 10.5px Segoe UI, system-ui, sans-serif";
      ctx.fillStyle = th.inkMuted;
      ctx.fillText("\u0394E wewn.", xLoss + bw * 0.5, baseY + 14);

      ctx.restore();
    }

    function draw() {
      if (stopped) return;
      const phys = computePhysics();
      syncOutputs(phys);
      const th = courseTheme();
      const rect = canvas.getBoundingClientRect();
      const mobile = rect.width < 540;
      const fitted = fitCanvas(canvas, mobile ? 430 : 325);
      if (!fitted) return;
      const { ctx, w, h } = fitted;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

      const wA = 46 + phys.m1 * 3.5;
      const wB = 46 + phys.m2 * 3.5;
      const hCart = 26;
      const cxHit = w * 0.5;
      const pxPerM = 18;

      if (simState.viewMode === "static") {
        // Dwa tory porównawcze: PRZED oraz PO
        const trackPre = 70;
        const trackPost = 136;
        ctx.fillStyle = th.inkMuted;
        ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("PRZED ZDERZENIEM", 14, 22);
        ctx.fillText(
          phys.collides ? "PO ZDERZENIU" : "BRAK ZDERZENIA (v\u2081 \u2264 v\u2082)",
          14,
          92
        );

        [trackPre, trackPost].forEach((ty) => {
          ctx.strokeStyle = th.lineSep;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(14, ty);
          ctx.lineTo(w - 14, ty);
          ctx.stroke();
        });

        drawCart(ctx, cxHit - wA * 0.65 - Math.max(0, phys.v1) * 5, trackPre, wA, hCart, "A", phys.m1, phys.v1, th.blueCol, th, 0.88);
        drawCart(ctx, cxHit + wB * 0.65 - Math.min(0, phys.v2) * 5, trackPre, wB, hCart, "B", phys.m2, phys.v2, th.heatCol, th, 0.88);

        if (phys.collides && simState.ctype === "inelastic") {
          const xJoint = cxHit + phys.v1After * 4;
          drawCart(ctx, xJoint - wA * 0.5 - 2, trackPost, wA, hCart, "A", phys.m1, phys.v1After, th.blueCol, th, 1);
          drawCart(ctx, xJoint + wB * 0.5 + 2, trackPost, wB, hCart, "B", phys.m2, phys.v2After, th.heatCol, th, 1);
          ctx.fillStyle = th.inkMain;
          ctx.fillRect(xJoint - 4, trackPost - hCart * 0.6, 8, 5);
        } else {
          drawCart(ctx, cxHit - wA * 0.6 + phys.v1After * 6, trackPost, wA, hCart, "A", phys.m1, phys.v1After, th.blueCol, th, 1);
          drawCart(ctx, cxHit + wB * 0.6 + phys.v2After * 6, trackPost, wB, hCart, "B", phys.m2, phys.v2After, th.heatCol, th, 1);
        }
      } else {
        // Animacja po jednym torze
        const trackY = 118;
        ctx.strokeStyle = th.lineSep;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(14, trackY);
        ctx.lineTo(w - 14, trackY);
        ctx.stroke();

        const tPhase = simState.phase; // 0..0.5 przed, 0.5..1 po
        const dtHit = 1.4; // s w obu połówkach
        let xA, xB, vA, vB, joined = false;
        if (!phys.collides) {
          const tShift = (tPhase - 0.5) * 1.6;
          xA = w * 0.35 + phys.v1 * pxPerM * tShift;
          xB = w * 0.65 + phys.v2 * pxPerM * tShift;
          vA = phys.v1;
          vB = phys.v2;
          ctx.fillStyle = th.inkMuted;
          ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Wózki nie doganiają się (v\u2081 \u2264 v\u2082)", w * 0.5, 24);
        } else if (tPhase < 0.5) {
          const tau = (0.5 - tPhase) * 2 * dtHit;
          xA = cxHit - wA * 0.5 - phys.v1 * pxPerM * tau;
          xB = cxHit + wB * 0.5 - phys.v2 * pxPerM * tau;
          vA = phys.v1;
          vB = phys.v2;
        } else {
          const tau = (tPhase - 0.5) * 2 * dtHit;
          if (simState.ctype === "inelastic") {
            const xJoint = cxHit + phys.v1After * pxPerM * tau;
            xA = xJoint - wA * 0.5;
            xB = xJoint + wB * 0.5;
            joined = true;
          } else {
            xA = cxHit - wA * 0.5 + phys.v1After * pxPerM * tau;
            xB = cxHit + wB * 0.5 + phys.v2After * pxPerM * tau;
          }
          vA = phys.v1After;
          vB = phys.v2After;
        }

        // Ograniczenie w granicach kadru
        xA = Math.max(wA * 0.5 + 16, Math.min(w - wA * 0.5 - 16, xA));
        xB = Math.max(wB * 0.5 + 16, Math.min(w - wB * 0.5 - 16, xB));

        ctx.fillStyle = th.inkMuted;
        ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(tPhase < 0.5 ? "FAZA: PRZED ZDERZENIEM" : "FAZA: PO ZDERZENIU", 14, 22);

        drawCart(ctx, xA, trackY, wA, hCart, "A", phys.m1, vA, th.blueCol, th, 1);
        drawCart(ctx, xB, trackY, wB, hCart, "B", phys.m2, vB, th.heatCol, th, 1);
        if (joined) {
          ctx.fillStyle = th.inkMain;
          ctx.fillRect((xA + xB) * 0.5 - 4, trackY - hCart * 0.6, 8, 5);
        }
      }

      // Wykresy na dole
      const topSplit = mobile ? 160 : 156;
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(12, topSplit);
      ctx.lineTo(w - 12, topSplit);
      ctx.stroke();

      if (mobile) {
        const halfBottom = (h - topSplit - 12) * 0.5;
        drawMomentumChart(ctx, 14, topSplit + 6, w - 28, halfBottom, phys, th);
        drawEnergyChart(ctx, 14, topSplit + halfBottom + 8, w - 28, halfBottom, phys, th);
      } else {
        drawMomentumChart(ctx, 14, topSplit + 8, w * 0.52 - 18, h - topSplit - 14, phys, th);
        drawEnergyChart(ctx, w * 0.54, topSplit + 8, w * 0.46 - 14, h - topSplit - 14, phys, th);
      }
    }

    function tick(ts) {
      if (stopped) return;
      if (lastTs == null) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (simState.viewMode === "anim" && simState.playing) {
        simState.phase = (simState.phase + dt * 0.26) % 1;
        draw();
      }
      rafId = requestAnimationFrame(tick);
    }

    function applyPreset(name) {
      if (name === "lesson-stop") {
        simState.ctype = "inelastic";
        inputs.m1.value = "2"; inputs.v1.value = "6";
        inputs.m2.value = "4"; inputs.v2.value = "-3";
      } else if (name === "elastic-zero") {
        simState.ctype = "elastic";
        inputs.m1.value = "2"; inputs.v1.value = "6";
        inputs.m2.value = "4"; inputs.v2.value = "-3";
      } else if (name === "elastic-swap") {
        simState.ctype = "elastic";
        inputs.m1.value = "2"; inputs.v1.value = "4";
        inputs.m2.value = "2"; inputs.v2.value = "0";
      } else if (name === "inelastic-rest") {
        simState.ctype = "inelastic";
        inputs.m1.value = "3"; inputs.v1.value = "4";
        inputs.m2.value = "1"; inputs.v2.value = "0";
      }
      draw();
    }

    ctypeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        simState.ctype = btn.dataset.ctype;
        draw();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    });

    Object.values(inputs).forEach((inp) => inp.addEventListener("input", draw));

    bindModeControls(
      root,
      simState,
      () => draw(),
      () => {
        simState.viewMode = "anim";
        simState.playing = true;
        simState.phase = 0.25;
        applyPreset("lesson-stop");
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(tick);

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
     4. D2 — Wahadło matematyczne i pionowa sprężyna (okres drgań + x(t))
     =================================================================== */
  function mountOscillatorSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Doświadczenie · Drgania</p>
            <h3 class="sim-title">Wahadło matematyczne i sprężyna pionowa</h3>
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
          <canvas class="sim-canvas" role="img" aria-label="Symulacja ruchu harmonicznego wahadła i ciężarka na sprężynie z wykresem wychylenia oraz odczytem okresu drgań"></canvas>
        </div>
        <div class="sim-presets" role="group" aria-label="Wybór oscylatora">
          <button type="button" class="sim-preset" data-model="pendulum" aria-pressed="true">Wahadło matematyczne</button>
          <button type="button" class="sim-preset" data-model="spring" aria-pressed="false">Sprężyna pionowa</button>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap" data-wrap="pendulum">
            <span>Długość wahadła <i>l</i> <b class="mono" data-value="length" aria-hidden="true"></b></span>
            <input type="range" min="0.25" max="2.00" step="0.05" value="1.00" data-param="length">
          </label>
          <label class="sim-range-wrap" data-wrap="pendulum">
            <span>Masa kulki <i>m</i> <b class="mono" data-value="pmass" aria-hidden="true"></b></span>
            <input type="range" min="0.2" max="2.0" step="0.1" value="0.5" data-param="pmass">
          </label>
          <label class="sim-range-wrap" data-wrap="spring" hidden>
            <span>Masa ciężarka <i>m</i> <b class="mono" data-value="smass" aria-hidden="true"></b></span>
            <input type="range" min="0.20" max="2.00" step="0.10" value="0.40" data-param="smass">
          </label>
          <label class="sim-range-wrap" data-wrap="spring" hidden>
            <span>Sztywność sprężyny <i>k</i> <b class="mono" data-value="stiffness" aria-hidden="true"></b></span>
            <input type="range" min="10" max="160" step="5" value="40" data-param="stiffness">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Przypadki porównawcze">
          <button type="button" class="sim-preset" data-preset="p-short" aria-pressed="false">Wahadło l = 0,25 m (T \u2248 1,00 s)</button>
          <button type="button" class="sim-preset" data-preset="p-4x" aria-pressed="true">Wahadło l = 1,00 m (4\u00D7 dłuższe \u2192 2T)</button>
          <button type="button" class="sim-preset" data-preset="s-base" aria-pressed="false">Sprężyna k = 40 N/m</button>
          <button type="button" class="sim-preset" data-preset="s-4k" aria-pressed="false">Sprężyna 4\u00D7 sztywniejsza (k = 160)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Okres drgań <i>T</i></span><strong class="mono" data-result="period"></strong></div>
          <div><span>Częstotliwość <i>f</i></span><strong class="mono" data-result="freq"></strong></div>
          <div><span>Częstość kołowa <i>\u03C9</i></span><strong class="mono" data-result="omega"></strong></div>
          <div><span data-extra-lbl>Uwaga fizyczna</span><strong class="mono" data-result="extra"></strong></div>
        </div>
        <p class="sim-hint">W przybliżeniu małych wychyleń okres <span class="sim-ink-blue">wahadła <i>T</i> = 2\u03C0\u221A(<i>l</i>/<i>g</i>)</span> zależy od długości nici i nie zależy od masy. Dla idealnej <span class="sim-ink-heat">sprężyny <i>T</i> = 2\u03C0\u221A(<i>m</i>/<i>k</i>)</span> czterokrotny wzrost sztywności skraca okres dwukrotnie.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const inputs = {
      length: root.querySelector('[data-param="length"]'),
      pmass: root.querySelector('[data-param="pmass"]'),
      smass: root.querySelector('[data-param="smass"]'),
      stiffness: root.querySelector('[data-param="stiffness"]')
    };
    const outs = {
      length: root.querySelector('[data-value="length"]'),
      pmass: root.querySelector('[data-value="pmass"]'),
      smass: root.querySelector('[data-value="smass"]'),
      stiffness: root.querySelector('[data-value="stiffness"]')
    };
    const modelBtns = [...root.querySelectorAll("[data-model]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const wrapsPendulum = [...root.querySelectorAll('[data-wrap="pendulum"]')];
    const wrapsSpring = [...root.querySelectorAll('[data-wrap="spring"]')];
    const outPeriod = root.querySelector('[data-result="period"]');
    const outFreq = root.querySelector('[data-result="freq"]');
    const outOmega = root.querySelector('[data-result="omega"]');
    const outExtra = root.querySelector('[data-result="extra"]');
    const extraLbl = root.querySelector("[data-extra-lbl]");

    const simState = {
      model: "pendulum",
      viewMode: "anim",
      playing: true,
      clock: 0
    };
    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const L = Number(inputs.length.value);
      const pmass = Number(inputs.pmass.value);
      const smass = Number(inputs.smass.value);
      const k = Number(inputs.stiffness.value);
      const isPend = simState.model === "pendulum";
      const T = isPend ? 2 * Math.PI * Math.sqrt(L / G_ACCEL) : 2 * Math.PI * Math.sqrt(smass / k);
      const freq = 1 / T;
      const omega = (2 * Math.PI) / T;
      const dl0Cm = ((smass * G_ACCEL) / k) * 100;
      const tCur = simState.viewMode === "static" ? 0 : simState.clock % 4.0;
      const phaseCos = Math.cos(omega * tCur);
      return { L, pmass, smass, k, isPend, T, freq, omega, dl0Cm, tCur, phaseCos };
    }

    function syncOutputs(phys) {
      outs.length.textContent = `${fmtPl(phys.L, 2)} m`;
      inputs.length.setAttribute("aria-valuetext", `${fmtPl(phys.L, 2)} metra`);
      outs.pmass.textContent = `${fmtPl(phys.pmass, 1)} kg`;
      inputs.pmass.setAttribute("aria-valuetext", `${fmtPl(phys.pmass, 1)} kilograma`);
      outs.smass.textContent = `${fmtPl(phys.smass, 2)} kg`;
      inputs.smass.setAttribute("aria-valuetext", `${fmtPl(phys.smass, 2)} kilograma`);
      outs.stiffness.textContent = `${fmtPl(phys.k, 0)} N/m`;
      inputs.stiffness.setAttribute("aria-valuetext", `${fmtPl(phys.k, 0)} niutona na metr`);

      wrapsPendulum.forEach((w) => { w.hidden = !phys.isPend; });
      wrapsSpring.forEach((w) => { w.hidden = phys.isPend; });
      modelBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.model === simState.model)));

      const tDec = phys.T < 1 ? 3 : 2;
      outPeriod.textContent = `${fmtPl(phys.T, tDec)} s`;
      outFreq.textContent = `${fmtPl(phys.freq, 2)} Hz`;
      outOmega.textContent = `${fmtPl(phys.omega, 2)} rad/s`;
      if (phys.isPend) {
        extraLbl.textContent = "Zależność od masy";
        outExtra.textContent = "brak zależności od m";
      } else {
        extraLbl.textContent = "Wydłużenie statyczne \u0394l\u2080";
        outExtra.textContent = `${fmtPl(phys.dl0Cm, 1)} cm`;
      }

      const eq = (a, b) => Math.abs(a - b) < 0.02;
      const activePreset =
        phys.isPend && eq(phys.L, 0.25) ? "p-short" :
        phys.isPend && eq(phys.L, 1.00) ? "p-4x" :
        !phys.isPend && eq(phys.smass, 0.40) && eq(phys.k, 40) ? "s-base" :
        !phys.isPend && eq(phys.smass, 0.40) && eq(phys.k, 160) ? "s-4k" : "";
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === activePreset)));
    }

    function drawPendulumApparatus(ctx, x0, y0, pw, ph, phys, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("STANOWISKO: WAHADŁO (\u03B8\u2080 = 8\u00B0)", x0 + 8, y0 + 16);

      const cx = x0 + pw * 0.5;
      const pivotY = y0 + 44;
      drawHatchSupport(ctx, cx - 54, cx + 54, pivotY, th, true);

      const minLen = 58;
      const maxLen = Math.min(ph - 92, 165);
      const lenPx = minLen + ((phys.L - 0.25) / 1.75) * (maxLen - minLen);

      // Pion równowagi
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx, pivotY);
      ctx.lineTo(cx, pivotY + lenPx + 24);
      ctx.stroke();
      ctx.restore();

      const thetaMax = (14 * Math.PI) / 180; // wyraźna wizualizacja małego kąta
      const theta = thetaMax * phys.phaseCos;
      const bx = cx + lenPx * Math.sin(theta);
      const by = pivotY + lenPx * Math.cos(theta);

      // Łuk wychylenia przy punkcie zaczepienia
      ctx.beginPath();
      ctx.arc(cx, pivotY, 34, Math.PI * 0.5 - thetaMax, Math.PI * 0.5 + thetaMax);
      ctx.strokeStyle = th.goldCol;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Nić
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, pivotY);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // Kulka (rozmiar dyskretnie pokazuje masę m)
      const rBob = 8 + phys.pmass * 4.2;
      const grad = ctx.createRadialGradient(bx - rBob * 0.3, by - rBob * 0.3, 1.5, bx, by, rBob);
      grad.addColorStop(0, th.isDark ? "#93C5FD" : "#5D8EB4");
      grad.addColorStop(1, th.blueCol);
      ctx.beginPath();
      ctx.arc(bx, by, rBob, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Siła przywracająca styczna (składowa F_t)
      if (Math.abs(phys.phaseCos) > 0.08) {
        const forceMag = -phys.phaseCos * 34;
        const tx = Math.cos(theta);
        const ty = -Math.sin(theta);
        drawArrow(ctx, bx, by, bx + forceMag * tx, by + forceMag * ty, th.heatCol, 2.2);
      }

      ctx.fillStyle = th.inkMuted;
      ctx.font = "600 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`l = ${fmtPl(phys.L, 2)} m · m = ${fmtPl(phys.pmass, 1)} kg`, cx, y0 + ph - 12);
      ctx.restore();
    }

    function drawSpringApparatus(ctx, x0, y0, pw, ph, phys, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("STANOWISKO: SPRĘŻYNA PIONOWA", x0 + 8, y0 + 16);

      const cx = x0 + pw * 0.5;
      const topY = y0 + 44;
      drawHatchSupport(ctx, cx - 54, cx + 54, topY, th, true);

      // Równowaga w stałej strefie + widoczna zależność wydłużenia statycznego
      const eqY = y0 + ph * 0.56;
      const ampPx = 28;
      const massY = eqY - ampPx * phys.phaseCos; // y w górę od równowagi -> mniejsze canvas Y

      // Linia równowagi y = 0
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = th.goldCol;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - 56, eqY);
      ctx.lineTo(cx + 56, eqY);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = th.goldCol;
      ctx.font = "600 10px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("y = 0 (równowaga)", cx + 60, eqY + 3.5);

      // Spirala sprężyny
      const coils = 10;
      const startSpringY = topY + 8;
      const endSpringY = massY - 14;
      const coilW = Math.max(8, 15 - (phys.k / 160) * 5);
      ctx.strokeStyle = th.blueCol;
      ctx.lineWidth = 1.6 + (phys.k / 160) * 1.4;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx, startSpringY);
      for (let i = 0; i < coils; i++) {
        const ySeg = startSpringY + ((endSpringY - startSpringY) * (i + 0.5)) / coils;
        const xSeg = cx + (i % 2 === 0 ? -coilW : coilW);
        ctx.lineTo(xSeg, ySeg);
      }
      ctx.lineTo(cx, endSpringY);
      ctx.stroke();

      // Ciężarek
      const bw = 28 + phys.smass * 8;
      const bh = 22 + phys.smass * 4;
      ctx.fillStyle = th.plateBg;
      ctx.beginPath();
      ctx.roundRect(cx - bw * 0.5, endSpringY, bw, bh, 3);
      ctx.fill();
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = th.inkMain;
      ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${fmtPl(phys.smass, 2)} kg`, cx, endSpringY + bh * 0.62);

      // Siła wypadkowa przywracająca ku y = 0
      if (Math.abs(phys.phaseCos) > 0.08) {
        const fDir = phys.phaseCos > 0 ? 1 : -1;
        const fyStart = endSpringY + bh * 0.5;
        drawArrow(ctx, cx - bw * 0.5 - 12, fyStart, cx - bw * 0.5 - 12, fyStart + fDir * 28 * Math.abs(phys.phaseCos), th.heatCol, 2.2);
      }

      ctx.fillStyle = th.inkMuted;
      ctx.font = "600 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`k = ${fmtPl(phys.k, 0)} N/m · \u0394l\u2080 = ${fmtPl(phys.dl0Cm, 1)} cm`, cx, y0 + ph - 12);
      ctx.restore();
    }

    function drawWavePanel(ctx, x0, y0, pw, ph, phys, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("WYCHYLENIE W CZASIE x(t) I POMIAR OKRESU T", x0 + 8, y0 + 16);

      const gx = x0 + 38;
      const gy = y0 + 36;
      const gw = pw - 52;
      const gh = ph - 74;
      drawGrid(ctx, gx, gy, gw, gh, 8, 4, th.p);

      const midY = gy + gh * 0.5;
      const ampPx = gh * 0.36;
      const tMax = 4.0;
      const toX = (t) => gx + (t / tMax) * gw;

      // Oś zera
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(gx, midY);
      ctx.lineTo(gx + gw, midY);
      ctx.stroke();

      // Krzywa harmoniczna cos(omega * t)
      ctx.strokeStyle = phys.isPend ? th.blueCol : th.heatCol;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      const steps = 180;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * tMax;
        const y = midY - ampPx * Math.cos(phys.omega * t);
        if (i === 0) ctx.moveTo(toX(t), y);
        else ctx.lineTo(toX(t), y);
      }
      ctx.stroke();

      // Klamra jednego pełnego okresu T od t = 0 do t = T
      if (phys.T <= tMax) {
        const x0P = toX(0);
        const x1P = toX(phys.T);
        const yBrace = midY - ampPx - 11;
        ctx.strokeStyle = th.goldCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x0P, yBrace + 5);
        ctx.lineTo(x0P, yBrace);
        ctx.lineTo(x1P, yBrace);
        ctx.lineTo(x1P, yBrace + 5);
        ctx.stroke();
        ctx.fillStyle = th.goldCol;
        ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`T = ${fmtPl(phys.T, phys.T < 1 ? 3 : 2)} s`, (x0P + x1P) * 0.5, yBrace - 4);
      }

      // Punkt bieżącej chwili
      if (simState.viewMode === "anim") {
        const curX = toX(phys.tCur);
        const curY = midY - ampPx * phys.phaseCos;
        ctx.beginPath();
        ctx.arc(curX, curY, 5, 0, Math.PI * 2);
        ctx.fillStyle = th.goldCol;
        ctx.fill();
        ctx.strokeStyle = th.surfaceBg;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Podpisy osi
      ctx.font = "10.5px Consolas, monospace";
      ctx.fillStyle = th.inkMuted;
      ctx.textAlign = "center";
      for (let t = 0; t <= 4; t += 1) {
        ctx.fillText(`${t} s`, toX(t), gy + gh + 14);
      }
      ctx.fillText("Czas t [s]", gx + gw * 0.5, gy + gh + 29);

      ctx.textAlign = "right";
      ctx.fillText("+A", gx - 6, midY - ampPx + 4);
      ctx.fillText("0", gx - 6, midY + 4);
      ctx.fillText("\u2212A", gx - 6, midY + ampPx + 4);
      ctx.restore();
    }

    function draw() {
      if (stopped) return;
      const phys = computePhysics();
      syncOutputs(phys);
      const th = courseTheme();
      const rect = canvas.getBoundingClientRect();
      const stacked = rect.width < 560;
      const fitted = fitCanvas(canvas, stacked ? 460 : 305);
      if (!fitted) return;
      const { ctx, w, h } = fitted;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

      if (stacked) {
        const hTop = h * 0.5;
        if (phys.isPend) drawPendulumApparatus(ctx, 8, 8, w - 16, hTop - 8, phys, th);
        else drawSpringApparatus(ctx, 8, 8, w - 16, hTop - 8, phys, th);
        drawWavePanel(ctx, 8, hTop + 4, w - 16, h - hTop - 12, phys, th);
      } else {
        const wLeft = w * 0.42;
        if (phys.isPend) drawPendulumApparatus(ctx, 8, 8, wLeft - 10, h - 16, phys, th);
        else drawSpringApparatus(ctx, 8, 8, wLeft - 10, h - 16, phys, th);
        drawWavePanel(ctx, wLeft + 4, 8, w - wLeft - 12, h - 16, phys, th);
      }
    }

    function tick(ts) {
      if (stopped) return;
      if (lastTs == null) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (simState.viewMode === "anim" && simState.playing) {
        simState.clock += dt;
        draw();
      }
      rafId = requestAnimationFrame(tick);
    }

    function applyPreset(name) {
      if (name === "p-short") {
        simState.model = "pendulum";
        inputs.length.value = "0.25";
      } else if (name === "p-4x") {
        simState.model = "pendulum";
        inputs.length.value = "1.00";
      } else if (name === "s-base") {
        simState.model = "spring";
        inputs.smass.value = "0.40";
        inputs.stiffness.value = "40";
      } else if (name === "s-4k") {
        simState.model = "spring";
        inputs.smass.value = "0.40";
        inputs.stiffness.value = "160";
      }
      draw();
    }

    modelBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        simState.model = btn.dataset.model;
        draw();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    });

    Object.values(inputs).forEach((inp) => inp.addEventListener("input", draw));

    bindModeControls(
      root,
      simState,
      () => draw(),
      () => {
        simState.viewMode = "anim";
        simState.playing = true;
        simState.clock = 0;
        inputs.pmass.value = "0.5";
        applyPreset("p-4x");
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(tick);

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
     5. W02 — Niepewność pomiaru, rozdzielczość przyrządu i model sprężyny
     =================================================================== */
  function mountUncertaintySim(root) {
    const LOADS = [0.5, 1.0, 1.5, 2.0];
    const SLOPE = 2.0; // cm/N -> Δl_mod(F) = 2,00 · F
    const BASE_NOISE = [-0.041, 0.036, -0.029, 0.042, -0.018, 0.024, -0.035, 0.031, -0.015, 0.028, -0.026, 0.019];

    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Doświadczenie · Metody i pomiary</p>
            <h3 class="sim-title">Niepewność pomiaru i model sprężyny</h3>
          </div>
          <div class="sim-head-actions">
            <div class="sim-mode-switch" role="group" aria-label="Tryb wizualizacji">
              <button type="button" data-view="anim" aria-pressed="true">Animacja</button>
              <button type="button" data-view="static" aria-pressed="false">Statyczna</button>
            </div>
            <button type="button" class="quiet sim-play" data-action="play">Pauza</button>
            <button type="button" class="quiet sim-play" data-resample>Nowa seria</button>
            <button type="button" class="quiet sim-play" data-reset>Od początku</button>
          </div>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" aria-label="Symulacja podziałki przyrządu i wykresu wydłużenia sprężyny z przedziałami niepewności"></canvas>
        </div>
        <div class="sim-presets" role="group" aria-label="Rozdzielczość przyrządu (działka)">
          <button type="button" class="sim-preset" data-res="0.05" aria-pressed="false">Działka 0,05 cm</button>
          <button type="button" class="sim-preset" data-res="0.10" aria-pressed="true">Działka 0,10 cm</button>
          <button type="button" class="sim-preset" data-res="0.20" aria-pressed="false">Działka 0,20 cm</button>
          <button type="button" class="sim-preset" data-res="0.50" aria-pressed="false">Działka 0,50 cm</button>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Liczba odczytów dla <i>F</i> = 1,00 N: <i>n</i> <b class="mono" data-value="n" aria-hidden="true"></b></span>
            <input type="range" min="1" max="12" step="1" value="5" data-param="n">
          </label>
        </div>
        <div class="sim-telemetry">
          <div><span>Średnia dla 1,00 N</span><strong class="mono" data-result="mean"></strong></div>
          <div><span>Niepewność <i>u</i>(Δ<i>l</i>)</span><strong class="mono" data-result="unc"></strong></div>
          <div><span>Niepewność względna</span><strong class="mono" data-result="rel"></strong></div>
          <div><span>Porównanie z 2,00 cm</span><strong data-result="verdict"></strong></div>
        </div>
        <p class="sim-hint">Założenia modelu: każdy odczyt kwantowany jest do działki przyrządu <i>d</i>, a niepewność szacujemy jako większą z dwóch wartości: działki <i>d</i> albo połowy rozstępu (<i>x</i><sub>max</sub> − <i>x</i><sub>min</sub>)/2. Jeśli przedział <span class="sim-ink-heat">[<i>x̄</i> − <i>u</i>; <i>x̄</i> + <i>u</i>]</span> obejmuje prostą modelu <span class="sim-ink-blue">Δ<i>l</i> = 2,00 · <i>F</i></span>, wynik jest z nią zgodny.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const nInput = root.querySelector('[data-param="n"]');
    const nOut = root.querySelector('[data-value="n"]');
    const resBtns = [...root.querySelectorAll("[data-res]")];
    const outMean = root.querySelector('[data-result="mean"]');
    const outUnc = root.querySelector('[data-result="unc"]');
    const outRel = root.querySelector('[data-result="rel"]');
    const outVerdict = root.querySelector('[data-result="verdict"]');

    let resolution = 0.10;
    let rawNoise = [...BASE_NOISE];
    let otherNoise = [-0.03, 0.02, -0.025, 0.03];
    let stopped = false;

    const quantize = (val, step) => Math.round(val / step) * step;

    function computePhysics() {
      const n = Number(nInput.value);
      const readings = rawNoise.slice(0, n).map((e) => quantize(SLOPE * 1.0 + e, resolution));
      const sum = readings.reduce((a, b) => a + b, 0);
      const mean = sum / n;
      const minV = Math.min(...readings);
      const maxV = Math.max(...readings);
      const halfRange = 0.5 * (maxV - minV);
      const unc = Math.max(resolution, halfRange);
      const relPct = (unc / Math.max(0.01, Math.abs(mean))) * 100;
      const consistent = Math.abs(mean - SLOPE * 1.0) <= unc + 1e-6;

      const series = LOADS.map((F, idx) => {
        if (Math.abs(F - 1.0) < 0.05) {
          return { F, val: mean, u: unc };
        }
        return { F, val: quantize(SLOPE * F + otherNoise[idx], resolution), u: resolution };
      });
      return { n, res: resolution, readings, mean, unc, relPct, consistent, series };
    }

    function syncOutputs(phys) {
      nOut.textContent = String(phys.n);
      nInput.setAttribute("aria-valuetext", `${phys.n} odczytów`);
      resBtns.forEach((b) =>
        b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.res) - phys.res) < 0.005))
      );
      outMean.textContent = `${fmtPl(phys.mean, 2)} cm`;
      outUnc.textContent = `\u00B1${fmtPl(phys.unc, 2)} cm`;
      outRel.textContent = `${fmtPl(phys.relPct, 1)}%`;
      outVerdict.textContent = phys.consistent ? "zgodny z modelem" : "poza przedziałem";
    }

    function drawRulerPanel(ctx, x0, y0, pw, ph, phys, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`ODCZYTY DLA F = 1,00 N (DZIAŁKA ${fmtPl(phys.res, 2)} cm)`, x0 + 8, y0 + 16);

      const rx = x0 + 24;
      const rw = pw - 48;
      const ry = y0 + ph * 0.62;
      const minCm = 1.2;
      const maxCm = 2.8;
      const toX = (v) => rx + ((v - minCm) / (maxCm - minCm)) * rw;

      // Zakres przedziału niepewności [mean - u, mean + u]
      const loX = Math.max(rx, toX(phys.mean - phys.unc));
      const hiX = Math.min(rx + rw, toX(phys.mean + phys.unc));
      ctx.fillStyle = th.isDark ? "rgba(240,113,82,0.18)" : "rgba(184,59,36,0.12)";
      ctx.fillRect(loX, ry - 48, hiX - loX, 48);

      // Linijka z działką równą wybranej rozdzielczości
      ctx.fillStyle = th.plateBg;
      ctx.fillRect(rx, ry, rw, 34);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(rx, ry, rw, 34);

      const stepsCount = Math.round((maxCm - minCm) / phys.res);
      for (let i = 0; i <= stepsCount; i++) {
        const cm = minCm + i * phys.res;
        const tx = toX(cm);
        const major = Math.abs(Math.round(cm * 2) - cm * 2) < 0.02;
        ctx.strokeStyle = major ? th.inkMain : th.inkSubtle;
        ctx.lineWidth = major ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(tx, ry);
        ctx.lineTo(tx, ry + (major ? 14 : 8));
        ctx.stroke();
        if (major) {
          ctx.fillStyle = th.inkMain;
          ctx.font = "10.5px Consolas, monospace";
          ctx.textAlign = "center";
          ctx.fillText(fmtPl(cm, 1), tx, ry + 26);
        }
      }

      // Linia modelu 2,00 cm
      const modX = toX(2.0);
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = th.blueCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(modX, ry - 58);
      ctx.lineTo(modX, ry);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = th.blueCol;
      ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("model: 2,00 cm", modX, ry - 63);

      // Poszczególne odczyty (ułożone kaskadowo pionowo, żeby się nie zlewały)
      phys.readings.forEach((val, idx) => {
        const px = toX(val);
        const py = ry - 12 - (idx % 4) * 9;
        ctx.beginPath();
        ctx.arc(px, py, 3.3, 0, Math.PI * 2);
        ctx.fillStyle = th.heatCol;
        ctx.fill();
      });

      // Znacznik średniej i niepewności
      const meanX = toX(phys.mean);
      ctx.strokeStyle = th.heatCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(meanX, ry - 48);
      ctx.lineTo(meanX, ry);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(loX, ry + 48);
      ctx.lineTo(hiX, ry + 48);
      ctx.moveTo(loX, ry + 43);
      ctx.lineTo(loX, ry + 53);
      ctx.moveTo(hiX, ry + 43);
      ctx.lineTo(hiX, ry + 53);
      ctx.stroke();

      ctx.fillStyle = th.heatCol;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`x\u0304 = ${fmtPl(phys.mean, 2)} \u00B1 ${fmtPl(phys.unc, 2)} cm`, meanX, ry + 64);
      ctx.restore();
    }

    function drawModelPanel(ctx, x0, y0, pw, ph, phys, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("DOPASOWANIE DO MODELU \u0394l(F) = 2,00\u00B7F", x0 + 8, y0 + 16);

      const gx = x0 + 44;
      const gy = y0 + 30;
      const gw = pw - 58;
      const gh = ph - 68;
      drawGrid(ctx, gx, gy, gw, gh, 5, 5, th.p);

      const fMax = 2.5;
      const dlMax = 5.0;
      const toX = (F) => gx + (F / fMax) * gw;
      const toY = (dl) => gy + gh - (dl / dlMax) * gh;

      // Prosta modelu
      ctx.strokeStyle = th.blueCol;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(0));
      ctx.lineTo(toX(2.4), toY(4.8));
      ctx.stroke();

      // Punkty z kreskami niepewności ±u
      phys.series.forEach((pt) => {
        const px = toX(pt.F);
        const py = toY(pt.val);
        const yTop = toY(Math.min(dlMax, pt.val + pt.u));
        const yBot = toY(Math.max(0, pt.val - pt.u));
        ctx.strokeStyle = th.heatCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px, yTop);
        ctx.lineTo(px, yBot);
        ctx.moveTo(px - 4, yTop);
        ctx.lineTo(px + 4, yTop);
        ctx.moveTo(px - 4, yBot);
        ctx.lineTo(px + 4, yBot);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(px, py, Math.abs(pt.F - 1.0) < 0.05 ? 4.8 : 3.6, 0, Math.PI * 2);
        ctx.fillStyle = Math.abs(pt.F - 1.0) < 0.05 ? th.heatCol : th.goldCol;
        ctx.fill();
      });

      // Osie
      ctx.font = "10.5px Consolas, monospace";
      ctx.fillStyle = th.inkMuted;
      ctx.textAlign = "center";
      for (let f = 0; f <= 2.5 + 1e-6; f += 0.5) {
        ctx.fillText(fmtPl(f, 1), toX(f), gy + gh + 14);
      }
      ctx.fillText("Siła F [N]", gx + gw * 0.5, gy + gh + 30);

      ctx.textAlign = "right";
      for (let dl = 0; dl <= 5; dl += 1) {
        ctx.fillText(`${dl}`, gx - 6, toY(dl) + 3.5);
      }
      ctx.save();
      ctx.translate(x0 + 14, gy + gh * 0.5);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.font = "600 11px Segoe UI, system-ui, sans-serif";
      ctx.fillText("\u0394l [cm]", 0, 0);
      ctx.restore();
      ctx.restore();
    }

    function draw() {
      if (stopped) return;
      const phys = computePhysics();
      syncOutputs(phys);
      const th = courseTheme();
      const rect = canvas.getBoundingClientRect();
      const stacked = rect.width < 560;
      const fitted = fitCanvas(canvas, stacked ? 460 : 305);
      if (!fitted) return;
      const { ctx, w, h } = fitted;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

      if (stacked) {
        const hTop = h * 0.49;
        drawRulerPanel(ctx, 8, 8, w - 16, hTop - 8, phys, th);
        drawModelPanel(ctx, 8, hTop + 4, w - 16, h - hTop - 12, phys, th);
      } else {
        const wLeft = w * 0.5;
        drawRulerPanel(ctx, 8, 8, wLeft - 10, h - 16, phys, th);
        drawModelPanel(ctx, wLeft + 4, 8, w - wLeft - 12, h - 16, phys, th);
      }
    }

    resBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        resolution = Number(btn.dataset.res);
        draw();
      });
    });

    // Animacja: kolejne odczyty dochodzą do serii (n = 1…12, potem od nowa)
    const playBtn = root.querySelector('[data-action="play"]');
    const viewBtns = [...root.querySelectorAll("[data-view]")];
    let playing = true, isStatic = false;
    const setPlaying = (on) => { playing = on; playBtn.textContent = on ? "Pauza" : "Odtwórz"; };
    const timer = setInterval(() => {
      if (stopped || isStatic || !playing) return;
      nInput.value = String((Number(nInput.value) % 12) + 1);
      draw();
    }, 600);
    playBtn.addEventListener("click", () => setPlaying(!playing));
    viewBtns.forEach((b) => b.addEventListener("click", () => {
      isStatic = b.dataset.view === "static";
      viewBtns.forEach((v) => v.setAttribute("aria-pressed", String(v === b)));
      playBtn.disabled = isStatic;
      setPlaying(!isStatic);
    }));
    nInput.addEventListener("input", () => { setPlaying(false); draw(); });

    root.querySelector("[data-resample]").addEventListener("click", () => {
      rawNoise = Array.from({ length: 12 }, () => (Math.random() - 0.5) * 0.14);
      otherNoise = LOADS.map(() => (Math.random() - 0.5) * 0.09);
      draw();
    });

    root.querySelector("[data-reset]").addEventListener("click", () => {
      resolution = 0.10;
      nInput.value = "5";
      rawNoise = [...BASE_NOISE];
      otherNoise = [-0.03, 0.02, -0.025, 0.03];
      draw();
    });

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();

    return {
      stop: () => {
        stopped = true;
        clearInterval(timer);
        observer.disconnect();
      },
      redraw: draw
    };
  }

  /* ===================================================================
     6. E3 — Ruch ładunku w jednorodnym polu elektrycznym
     =================================================================== */
  function mountElectricFieldSim(root) {
    const QM_RATIO = 0.01; // |q|/m [C/kg] -> przy E = 200 N/C daje |a_y| = 2,0 m/s^2
    const X_MAX_M = 0.10;  // długość okładek 10 cm
    const X_OUT_M = 0.08;  // punkt pomiarowy z lekcji 3.2 (8,0 cm)
    const PLATE_Y_M = 0.064; // +/- 6,4 cm od osi wlotowej (daje czysty odstęp dla wektora F przy dy = 4 cm)

    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Doświadczenie · Elektrostatyka</p>
            <h3 class="sim-title">Ładunek w jednorodnym polu elektrycznym</h3>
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
          <canvas class="sim-canvas" role="img" aria-label="Symulacja toru cząstki naładowanej w jednorodnym polu elektrycznym z wektorami siły i prędkości"></canvas>
        </div>
        <div class="sim-presets" role="group" aria-label="Znak ładunku">
          <button type="button" class="sim-preset" data-sign="1" aria-pressed="true">Ładunek +<i>q</i></button>
          <button type="button" class="sim-preset" data-sign="-1" aria-pressed="false">Ładunek \u2212<i>q</i></button>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Natężenie pola <i>E</i> (w dół) <b class="mono" data-value="field" aria-hidden="true"></b></span>
            <input type="range" min="0" max="400" step="20" value="200" data-param="field">
          </label>
          <label class="sim-range-wrap">
            <span>Prędkość początkowa <i>v</i><sub>0</sub> <b class="mono" data-value="v0" aria-hidden="true"></b></span>
            <input type="range" min="0.2" max="1.0" step="0.1" value="0.4" data-param="v0">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Przypadki kontrolne">
          <button type="button" class="sim-preset" data-preset="pos" aria-pressed="true">+<i>q</i>, <i>E</i> = 200 N/C</button>
          <button type="button" class="sim-preset" data-preset="neg" aria-pressed="false">\u2212<i>q</i>, <i>E</i> = 200 N/C</button>
          <button type="button" class="sim-preset" data-preset="zero" aria-pressed="false"><i>E</i> = 0 N/C (ruch prostoliniowy)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Przyspieszenie <i>a</i><sub>y</sub></span><strong class="mono" data-result="ay"></strong></div>
          <div><span>Odchylenie przy <i>x</i> = 8 cm</span><strong class="mono" data-result="dy"></strong></div>
          <div><span>Kierunek odchylenia</span><strong data-result="dir"></strong></div>
          <div><span>Szybkość przy <i>x</i> = 8 cm</span><strong class="mono" data-result="vout"></strong></div>
        </div>
        <p class="sim-hint">Wektor pola <b><i>E</i></b> jest skierowany pionowo w dół. Składowa pozioma prędkości <span class="sim-ink-blue"><i>v</i><sub>x</sub> = <i>v</i><sub>0</sub></span> pozostaje stała, a <span class="sim-ink-heat">siła elektryczna <i>F</i> = <i>qE</i></span> nadaje cząstce pionowe przyspieszenie. Przy <i>E</i> = 0 tor jest linią prostą.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const fieldInput = root.querySelector('[data-param="field"]');
    const v0Input = root.querySelector('[data-param="v0"]');
    const fieldOut = root.querySelector('[data-value="field"]');
    const v0Out = root.querySelector('[data-value="v0"]');
    const signBtns = [...root.querySelectorAll("[data-sign]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outAy = root.querySelector('[data-result="ay"]');
    const outDy = root.querySelector('[data-result="dy"]');
    const outDir = root.querySelector('[data-result="dir"]');
    const outVout = root.querySelector('[data-result="vout"]');

    const simState = {
      sign: 1,
      viewMode: "anim",
      playing: true,
      phase: 0.72
    };
    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const E = Number(fieldInput.value);
      const v0 = Number(v0Input.value);
      const ay = -simState.sign * QM_RATIO * E; // oś y w górę, E w dół
      const tMax = X_MAX_M / v0;
      const tHitPlate = Math.abs(ay) > 1e-6 ? Math.sqrt((2 * PLATE_Y_M) / Math.abs(ay)) : Infinity;
      const tFlight = Math.min(tMax, tHitPlate);
      const hitPlate = tHitPlate < tMax;
      const tOut = X_OUT_M / v0;
      const dyOutM = 0.5 * ay * tOut * tOut;
      const dyOutCm = dyOutM * 100;
      const vyOut = ay * tOut;
      const vOut = Math.hypot(v0, vyOut);
      return { E, v0, sign: simState.sign, ay, tMax, tFlight, hitPlate, dyOutCm, vOut };
    }

    function syncOutputs(phys) {
      fieldOut.textContent = `${fmtPl(phys.E, 0)} N/C`;
      fieldInput.setAttribute("aria-valuetext", `${fmtPl(phys.E, 0)} niutona na kulomb`);
      v0Out.textContent = `${fmtPl(phys.v0, 2)} m/s`;
      v0Input.setAttribute("aria-valuetext", `${fmtPl(phys.v0, 2)} metra na sekundę`);
      signBtns.forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.sign) === phys.sign)));

      outAy.textContent = `${fmtSignedPl(phys.ay, 1, phys.ay > 0.01)} m/s\u00B2`;
      if (phys.hitPlate && Math.abs(phys.dyOutCm) > PLATE_Y_M * 100) {
        outDy.textContent = "uderza w okładkę";
      } else {
        outDy.textContent = `${fmtSignedPl(phys.dyOutCm, 1, phys.dyOutCm > 0.01)} cm`;
      }
      outDir.textContent =
        phys.E === 0 ? "brak (ruch po prostej)" :
        phys.ay < 0 ? "w dół (zgodnie z E)" : "w górę (przeciwnie do E)";
      outVout.textContent = `${fmtPl(phys.vOut, 2)} m/s`;

      const eq = (a, b) => Math.abs(a - b) < 0.05;
      const activePreset =
        phys.E === 0 ? "zero" :
        phys.sign === 1 && eq(phys.E, 200) && eq(phys.v0, 0.4) ? "pos" :
        phys.sign === -1 && eq(phys.E, 200) && eq(phys.v0, 0.4) ? "neg" : "";
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === activePreset)));
    }

    function draw() {
      if (stopped) return;
      const phys = computePhysics();
      syncOutputs(phys);
      const th = courseTheme();
      const mobile = canvas.getBoundingClientRect().width < 520;
      const fitted = fitCanvas(canvas, mobile ? 340 : 305);
      if (!fitted) return;
      const { ctx, w, h } = fitted;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

      const xLeft = 48;
      const xRight = w - 28;
      const yTopPlate = 42;
      const yBotPlate = h - 38;
      const yMid = (yTopPlate + yBotPlate) * 0.5;
      const halfSpanPx = yMid - yTopPlate;

      const toPxX = (xm) => xLeft + (xm / X_MAX_M) * (xRight - xLeft);
      const toPxY = (ym) => yMid - (ym / PLATE_Y_M) * halfSpanPx;

      // Linie pola E (skierowane w dół, znikają przy E = 0)
      if (phys.E > 0) {
        ctx.save();
        ctx.globalAlpha = 0.25 + 0.55 * (phys.E / 400);
        for (let i = 1; i <= 6; i++) {
          const lx = xLeft + ((xRight - xLeft) * i) / 7;
          drawArrow(ctx, lx, yTopPlate + 10, lx, yBotPlate - 10, th.goldCol, 1.3);
        }
        ctx.restore();
      }

      // Okładki kondensatora
      ctx.save();
      ctx.fillStyle = phys.E > 0 ? th.heatCol : th.inkSubtle;
      ctx.fillRect(xLeft, yTopPlate - 7, xRight - xLeft, 7);
      ctx.fillStyle = phys.E > 0 ? th.blueCol : th.inkSubtle;
      ctx.fillRect(xLeft, yBotPlate, xRight - xLeft, 7);
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillStyle = phys.E > 0 ? th.heatCol : th.inkSubtle;
      ctx.fillText(phys.E > 0 ? "+ + +" : "E = 0", xRight, yTopPlate - 13);
      ctx.fillStyle = phys.E > 0 ? th.blueCol : th.inkSubtle;
      ctx.fillText(phys.E > 0 ? "\u2212 \u2212 \u2212" : "brak pola", xRight, yBotPlate + 20);
      ctx.restore();

      // Oś pozioma y = 0 i płaszczyzna odczytu x = 8,0 cm
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(xLeft - 14, yMid);
      ctx.lineTo(xRight, yMid);
      ctx.moveTo(toPxX(X_OUT_M), yTopPlate + 4);
      ctx.lineTo(toPxX(X_OUT_M), yBotPlate - 4);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = th.inkMuted;
      ctx.font = "600 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("x = 8,0 cm", toPxX(X_OUT_M), yBotPlate + 20);
      ctx.textAlign = "left";
      ctx.fillText(
        phys.E > 0 ? `TOR CZĄSTKI (E = ${fmtPl(phys.E, 0)} N/C w dół)` : "TOR PROSTOLINIOWY (E = 0)",
        14,
        20
      );

      // Tor paraboliczny
      const colMain = phys.sign > 0 ? th.heatCol : th.blueCol;
      ctx.save();
      ctx.strokeStyle = colMain;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      const segs = 72;
      for (let i = 0; i <= segs; i++) {
        const t = (i / segs) * phys.tFlight;
        const px = toPxX(phys.v0 * t);
        const py = toPxY(0.5 * phys.ay * t * t);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Pozycja cząstki + wektory v oraz F
      const tCur = simState.viewMode === "anim"
        ? simState.phase * phys.tFlight
        : Math.min(X_OUT_M / phys.v0, phys.tFlight);
      const curX = toPxX(phys.v0 * tCur);
      const curY = toPxY(0.5 * phys.ay * tCur * tCur);
      const vx = phys.v0;
      const vy = phys.ay * tCur;

      // Wektor prędkości stycznej
      drawArrow(ctx, curX, curY, curX + vx * 62, curY - vy * 36, th.blueCol, 2.2);
      ctx.fillStyle = th.blueCol;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("v", curX + vx * 62 + 4, curY - vy * 36 + 3);

      // Wektor siły elektrycznej (znika dla E = 0)
      if (phys.E > 0) {
        const fDirCanvasY = phys.ay < 0 ? 1 : -1;
        const fLen = 16 + (phys.E / 400) * 16;
        drawArrow(ctx, curX, curY, curX, curY + fDirCanvasY * fLen, th.heatCol, 2.2);
        ctx.fillStyle = th.heatCol;
        ctx.textAlign = "right";
        ctx.fillText("F", curX - 7, curY + fDirCanvasY * fLen * 0.6 + 3);
      }

      // Cząstka ze znakiem
      ctx.beginPath();
      ctx.arc(curX, curY, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = colMain;
      ctx.fill();
      ctx.strokeStyle = th.surfaceBg;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(phys.sign > 0 ? "+q" : "\u2212q", curX, curY + 3.8);
    }

    function tick(ts) {
      if (stopped) return;
      if (lastTs == null) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (simState.viewMode === "anim" && simState.playing) {
        simState.phase = (simState.phase + dt * 0.42) % 1;
        draw();
      }
      rafId = requestAnimationFrame(tick);
    }

    function applyPreset(name) {
      if (name === "pos") {
        simState.sign = 1;
        fieldInput.value = "200";
        v0Input.value = "0.4";
      } else if (name === "neg") {
        simState.sign = -1;
        fieldInput.value = "200";
        v0Input.value = "0.4";
      } else if (name === "zero") {
        fieldInput.value = "0";
      }
      draw();
    }

    signBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        simState.sign = Number(btn.dataset.sign);
        draw();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    });

    [fieldInput, v0Input].forEach((inp) => inp.addEventListener("input", draw));

    bindModeControls(
      root,
      simState,
      () => draw(),
      () => {
        simState.viewMode = "anim";
        simState.playing = true;
        simState.phase = 0.2;
        applyPreset("pos");
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(tick);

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
     7. P2 — Źródło z SEM i oporem wewnętrznym pod obciążeniem + U(I)
     =================================================================== */
  function mountSourceSim(root) {
    const EMF = 10.0;

    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Doświadczenie · Prąd elektryczny</p>
            <h3 class="sim-title">Źródło pod obciążeniem i charakterystyka <i>U</i>(<i>I</i>)</h3>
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
          <canvas class="sim-canvas" role="img" aria-label="Schemat obwodu ze źródłem o oporze wewnętrznym oraz wykres zależności U od I i bilans mocy"></canvas>
        </div>
        <div class="sim-presets" role="group" aria-label="Stan wyłącznika">
          <button type="button" class="sim-preset" data-circuit="closed" aria-pressed="true">Obwód zamknięty</button>
          <button type="button" class="sim-preset" data-circuit="open" aria-pressed="false">Obwód otwarty (<i>I</i> = 0)</button>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Opór odbiornika <i>R</i> <b class="mono" data-value="rload" aria-hidden="true"></b></span>
            <input type="range" min="0.5" max="20.0" step="0.5" value="8.0" data-param="rload">
          </label>
          <label class="sim-range-wrap">
            <span>Opór wewnętrzny <i>R</i><sub>w</sub> <b class="mono" data-value="rw" aria-hidden="true"></b></span>
            <input type="range" min="0.5" max="5.0" step="0.5" value="2.0" data-param="rw">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Przykłady z lekcji">
          <button type="button" class="sim-preset" data-preset="lesson" aria-pressed="true">Przykład 2.4 (8 \u03A9, 2 \u03A9)</button>
          <button type="button" class="sim-preset" data-preset="open" aria-pressed="false">Bieg jałowy (I = 0, U = \u2130)</button>
          <button type="button" class="sim-preset" data-preset="match" aria-pressed="false">R = R<sub>w</sub> (maks. moc odb.)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Natężenie prądu <i>I</i></span><strong class="mono" data-result="current"></strong></div>
          <div><span>Napięcie zaciskowe <i>U</i></span><strong class="mono" data-result="voltage"></strong></div>
          <div><span>Moc źródła \u2130\u00B7<i>I</i></span><strong class="mono" data-result="p-source"></strong></div>
          <div><span>Bilans <i>P</i><sub>odb</sub> + <i>P</i><sub>wew</sub></span><strong class="mono" data-result="p-split"></strong></div>
        </div>
        <p class="sim-hint">Przy otwartym obwodzie <i>I</i> = 0, więc napięcie zaciskowe równa się <span class="sim-ink-blue">SEM \u2130 = 10,0 V</span>. Pod obciążeniem <i>U</i> = \u2130 \u2212 <i>I</i>\u00B7<i>R</i><sub>w</sub>, a całkowita moc źródła \u2130\u00B7<i>I</i> dzieli się między <span class="sim-ink-blue">odbiornik (<i>U</i>\u00B7<i>I</i>)</span> oraz <span class="sim-ink-heat">opór wewnętrzny (<i>I</i>\u00B2<i>R</i><sub>w</sub>)</span>.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const rLoadInput = root.querySelector('[data-param="rload"]');
    const rwInput = root.querySelector('[data-param="rw"]');
    const rLoadOut = root.querySelector('[data-value="rload"]');
    const rwOut = root.querySelector('[data-value="rw"]');
    const circuitBtns = [...root.querySelectorAll("[data-circuit]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outI = root.querySelector('[data-result="current"]');
    const outU = root.querySelector('[data-result="voltage"]');
    const outPsrc = root.querySelector('[data-result="p-source"]');
    const outPsplit = root.querySelector('[data-result="p-split"]');

    const simState = {
      circuit: "closed",
      viewMode: "anim",
      playing: true,
      clock: 0
    };
    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const R = Number(rLoadInput.value);
      const Rw = Number(rwInput.value);
      const isOpen = simState.circuit === "open";
      const I = isOpen ? 0 : EMF / (R + Rw);
      const U = isOpen ? EMF : EMF - I * Rw;
      const pSrc = EMF * I;
      const pLoad = U * I;
      const pInt = I * I * Rw;
      const Iz = EMF / Rw;
      return { R, Rw, isOpen, I, U, pSrc, pLoad, pInt, Iz };
    }

    function syncOutputs(phys) {
      rLoadOut.textContent = `${fmtPl(phys.R, 1)} \u03A9`;
      rLoadInput.setAttribute("aria-valuetext", `${fmtPl(phys.R, 1)} oma`);
      rLoadInput.disabled = phys.isOpen;
      rwOut.textContent = `${fmtPl(phys.Rw, 1)} \u03A9`;
      rwInput.setAttribute("aria-valuetext", `${fmtPl(phys.Rw, 1)} oma`);

      circuitBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.circuit === simState.circuit)));
      outI.textContent = `${fmtPl(phys.I, 2)} A`;
      outU.textContent = `${fmtPl(phys.U, 2)} V`;
      outPsrc.textContent = `${fmtPl(phys.pSrc, 1)} W`;
      outPsplit.textContent = `${fmtPl(phys.pLoad, 1)} W + ${fmtPl(phys.pInt, 1)} W`;

      const eq = (a, b) => Math.abs(a - b) < 0.05;
      const activePreset =
        phys.isOpen ? "open" :
        eq(phys.R, 8.0) && eq(phys.Rw, 2.0) ? "lesson" :
        eq(phys.R, phys.Rw) ? "match" : "";
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === activePreset)));
    }

    function drawCircuitPanel(ctx, x0, y0, pw, ph, phys, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("OBWÓD ZE ŹRÓDŁEM (\u2130 = 10,0 V) I BILANS MOCY", x0 + 8, y0 + 16);

      const cx1 = x0 + 44;
      const cx2 = x0 + pw - 36;
      const cy1 = y0 + 44;
      const cy2 = y0 + ph - 78;
      const midX = (cx1 + cx2) * 0.5;
      const midY = (cy1 + cy2) * 0.5;

      // Ramka rzeczywistego źródła (SEM + R_w) na górnej gałęzi
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = th.goldCol;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(cx1 + 26, cy1 - 22, cx2 - cx1 - 52, 44);
      ctx.restore();

      // Przewody pętli głównej (lewa, prawa, dolna, górna z przerwą na wyłącznik w lewej gałęzi)
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      // Góra
      ctx.moveTo(cx1, cy1); ctx.lineTo(midX - 44, cy1);
      ctx.moveTo(midX - 28, cy1); ctx.lineTo(midX + 6, cy1);
      ctx.moveTo(midX + 54, cy1); ctx.lineTo(cx2, cy1);
      // Prawa gałąź
      ctx.moveTo(cx2, cy1); ctx.lineTo(cx2, cy2);
      // Dół do opornika R
      ctx.moveTo(cx2, cy2); ctx.lineTo(midX + 26, cy2);
      ctx.moveTo(midX - 26, cy2); ctx.lineTo(cx1, cy2);
      // Lewa gałąź z przerwą wyłącznika
      ctx.moveTo(cx1, cy2); ctx.lineTo(cx1, midY + 14);
      ctx.moveTo(cx1, midY - 14); ctx.lineTo(cx1, cy1);
      ctx.stroke();

      // Wyłącznik po lewej
      ctx.strokeStyle = phys.isOpen ? th.heatCol : th.greenCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx1, midY + 14);
      if (phys.isOpen) ctx.lineTo(cx1 - 14, midY - 10);
      else ctx.lineTo(cx1, midY - 14);
      ctx.stroke();

      // Ogniwo SEM na górze
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(midX - 44, cy1 - 14); ctx.lineTo(midX - 44, cy1 + 14); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(midX - 28, cy1 - 8); ctx.lineTo(midX - 28, cy1 + 8); ctx.stroke();
      ctx.fillStyle = th.inkMain;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("\u2130", midX - 50, cy1 - 7);

      // Opór wewnętrzny R_w (pomarańczowy prostokąt obok ogniwa)
      ctx.fillStyle = th.heatCol;
      ctx.fillRect(midX + 6, cy1 - 9, 48, 18);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 10px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`Rw=${fmtPl(phys.Rw, 1)}`, midX + 30, cy1 + 3.5);

      // Amperomierz na prawej gałęzi
      ctx.beginPath();
      ctx.arc(cx2, midY, 13, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg;
      ctx.fill();
      ctx.strokeStyle = th.blueCol;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = th.blueCol;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.fillText("A", cx2, midY + 4);

      // Odbiornik R na dole (niebieski)
      ctx.fillStyle = th.blueCol;
      ctx.fillRect(midX - 26, cy2 - 9, 52, 18);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 10px Consolas, monospace";
      ctx.fillText(`R=${fmtPl(phys.R, 1)}`, midX, cy2 + 3.5);

      // Woltomierz V w gałęzi równoległej powyżej źródła lub pod ramką
      ctx.fillStyle = th.goldCol;
      ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
      ctx.fillText(`U = ${fmtPl(phys.U, 2)} V  |  I = ${fmtPl(phys.I, 2)} A`, midX, midY + 4);

      // Animowany przepływ prądu przy zamkniętym obwodzie
      if (simState.viewMode === "anim" && phys.I > 0.01) {
        const speed = 0.25 + Math.min(1.5, phys.I * 0.25);
        const pts = [
          [cx1, cy1], [cx2, cy1], [cx2, cy2], [cx1, cy2]
        ];
        const segLen = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
        const lens = [segLen(pts[0], pts[1]), segLen(pts[1], pts[2]), segLen(pts[2], pts[3]), segLen(pts[3], pts[0])];
        const totalL = lens.reduce((a, b) => a + b, 0);
        const count = 8;
        for (let k = 0; k < count; k++) {
          let d = (((simState.clock * speed * 120) + (k / count) * totalL) % totalL);
          for (let s = 0; s < 4; s++) {
            if (d <= lens[s]) {
              const t = d / lens[s];
              const px = pts[s][0] + (pts[(s + 1) % 4][0] - pts[s][0]) * t;
              const py = pts[s][1] + (pts[(s + 1) % 4][1] - pts[s][1]) * t;
              ctx.beginPath();
              ctx.arc(px, py, 3.2, 0, Math.PI * 2);
              ctx.fillStyle = th.blueCol;
              ctx.fill();
              break;
            }
            d -= lens[s];
          }
        }
      }

      // Pasek bilansu mocy u dołu panelu
      const barX = x0 + 16;
      const barY = y0 + ph - 40;
      const barW = pw - 32;
      const barH = 16;
      ctx.fillStyle = th.plateBg;
      ctx.fillRect(barX, barY, barW, barH);
      if (phys.pSrc > 0.05) {
        const wLoad = barW * (phys.pLoad / phys.pSrc);
        ctx.fillStyle = th.blueCol;
        ctx.fillRect(barX, barY, wLoad, barH);
        ctx.fillStyle = th.heatCol;
        ctx.fillRect(barX + wLoad, barY, barW - wLoad, barH);
      }
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barW, barH);

      ctx.fillStyle = th.inkMuted;
      ctx.font = "600 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`P odb = ${fmtPl(phys.pLoad, 1)} W  |  P wew = ${fmtPl(phys.pInt, 1)} W  |  \u03A3 = ${fmtPl(phys.pSrc, 1)} W`, barX, barY + 30);
      ctx.restore();
    }

    function drawCharPanel(ctx, x0, y0, pw, ph, phys, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("CHARAKTERYSTYKA U(I) = \u2130 \u2212 I\u00B7Rw", x0 + 8, y0 + 16);

      const gx = x0 + 44;
      const gy = y0 + 30;
      const gw = pw - 58;
      const gh = ph - 68;
      const iMax = Math.max(5, Math.ceil(phys.Iz));
      const uMax = 12;
      drawGrid(ctx, gx, gy, gw, gh, 5, 4, th.p);

      const toX = (i) => gx + (i / iMax) * gw;
      const toY = (u) => gy + gh - (u / uMax) * gh;

      // Prosta charakterystyki źródła od (0, EMF) do (Iz, 0)
      ctx.strokeStyle = th.blueCol;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(EMF));
      ctx.lineTo(toX(phys.Iz), toY(0));
      ctx.stroke();

      // Punkty krańcowe SEM i prąd zwarcia I_z
      ctx.beginPath();
      ctx.arc(toX(0), toY(EMF), 3.6, 0, Math.PI * 2);
      ctx.arc(toX(phys.Iz), toY(0), 3.6, 0, Math.PI * 2);
      ctx.fillStyle = th.goldCol;
      ctx.fill();

      // Bieżący punkt pracy (I, U)
      const px = toX(phys.I);
      const py = toY(phys.U);
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = th.heatCol;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px, toY(0));
      ctx.lineTo(px, py);
      ctx.lineTo(gx, py);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(px, py, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = th.heatCol;
      ctx.fill();
      ctx.strokeStyle = th.surfaceBg;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = th.heatCol;
      ctx.font = "700 10.8px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = phys.I > iMax * 0.6 ? "right" : "left";
      ctx.fillText(`(${fmtPl(phys.I, 2)} A; ${fmtPl(phys.U, 2)} V)`, px + (phys.I > iMax * 0.6 ? -8 : 8), Math.max(gy + 16, py - 9));

      // Osie
      ctx.font = "10.5px Consolas, monospace";
      ctx.fillStyle = th.inkMuted;
      ctx.textAlign = "center";
      const ticks = 5;
      for (let k = 0; k <= ticks; k++) {
        const iv = (iMax * k) / ticks;
        ctx.fillText(fmtPl(iv, iMax % 5 === 0 ? 0 : 1), toX(iv), gy + gh + 14);
      }
      ctx.fillText("Natężenie I [A]", gx + gw * 0.5, gy + gh + 30);

      ctx.textAlign = "right";
      for (let u = 0; u <= 12; u += 3) {
        ctx.fillText(`${u}`, gx - 6, toY(u) + 3.5);
      }
      ctx.save();
      ctx.translate(x0 + 14, gy + gh * 0.5);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.font = "600 11px Segoe UI, system-ui, sans-serif";
      ctx.fillText("U [V]", 0, 0);
      ctx.restore();
      ctx.restore();
    }

    function draw() {
      if (stopped) return;
      const phys = computePhysics();
      syncOutputs(phys);
      const th = courseTheme();
      const rect = canvas.getBoundingClientRect();
      const stacked = rect.width < 560;
      const fitted = fitCanvas(canvas, stacked ? 470 : 310);
      if (!fitted) return;
      const { ctx, w, h } = fitted;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

      if (stacked) {
        const hTop = h * 0.52;
        drawCircuitPanel(ctx, 8, 8, w - 16, hTop - 8, phys, th);
        drawCharPanel(ctx, 8, hTop + 4, w - 16, h - hTop - 12, phys, th);
      } else {
        const wLeft = w * 0.51;
        drawCircuitPanel(ctx, 8, 8, wLeft - 10, h - 16, phys, th);
        drawCharPanel(ctx, wLeft + 4, 8, w - wLeft - 12, h - 16, phys, th);
      }
    }

    function tick(ts) {
      if (stopped) return;
      if (lastTs == null) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (simState.viewMode === "anim" && simState.playing) {
        simState.clock += dt;
        draw();
      }
      rafId = requestAnimationFrame(tick);
    }

    function applyPreset(name) {
      if (name === "lesson") {
        simState.circuit = "closed";
        rLoadInput.value = "8.0";
        rwInput.value = "2.0";
      } else if (name === "open") {
        simState.circuit = "open";
      } else if (name === "match") {
        simState.circuit = "closed";
        rwInput.value = "2.0";
        rLoadInput.value = "2.0";
      }
      draw();
    }

    circuitBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        simState.circuit = btn.dataset.circuit;
        draw();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    });

    [rLoadInput, rwInput].forEach((inp) => inp.addEventListener("input", draw));

    bindModeControls(
      root,
      simState,
      () => draw(),
      () => {
        simState.viewMode = "anim";
        simState.playing = true;
        simState.clock = 0;
        applyPreset("lesson");
      }
    );

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(tick);

    return {
      stop: () => {
        stopped = true;
        cancelAnimationFrame(rafId);
        observer.disconnect();
      },
      redraw: draw
    };
  }

  window.FizCourseSims = {
    mountLensSim,
    mountPhotoelectricSim,
    mountCollisionSim,
    mountOscillatorSim,
    mountUncertaintySim,
    mountElectricFieldSim,
    mountSourceSim
  };
})();
