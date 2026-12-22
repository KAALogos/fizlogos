/* =====================================================================
   fizLOGOS — Moduł symulacji kursowych (Partia 2: M2, FO02, FA01)
   100% offline Canvas, estetyka Ciechanowski / Quanta, motyw antracyt,
   obsługa klawiatury, dotyku oraz trybu Animacja | Statyczna.
   ===================================================================== */
(function () {
  "use strict";

  const G_ACCEL = 9.81;
  const HC_EV_NM = 1239.84;
  const RYDBERG_EV = 13.6;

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

  function fmtHalfUp(val, dec = 2) {
    const factor = Math.pow(10, dec);
    const rounded = Math.round((Math.abs(val) + 1e-9) * factor) / factor;
    const signed = val < 0 && rounded > 0 ? -rounded : rounded;
    return fmtPl(signed, dec);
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

  function drawHatchLine(ctx, x1, y1, x2, y2, th, side = 1) {
    ctx.save();
    ctx.strokeStyle = th.inkMain;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 6) {
      ctx.restore();
      return;
    }
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy * side;
    const ny = ux * side;
    ctx.strokeStyle = th.inkSubtle;
    ctx.lineWidth = 1;
    for (let s = 4; s < len - 2; s += 8) {
      const px = x1 + ux * s;
      const py = y1 + uy * s;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + nx * 6 - ux * 3, py + ny * 6 - uy * 3);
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

  function wavelengthToRgb(nm, isDark) {
    let r = 0, g = 0, b = 0;
    if (nm < 380) {
      return isDark ? "#B794FF" : "#6B3FC2";
    } else if (nm > 750) {
      return isDark ? "#D9665B" : "#962B24";
    } else if (nm < 440) {
      r = -(nm - 440) / (440 - 380);
      g = 0;
      b = 1;
    } else if (nm < 490) {
      r = 0;
      g = (nm - 440) / (490 - 440);
      b = 1;
    } else if (nm < 510) {
      r = 0;
      g = 1;
      b = -(nm - 510) / (510 - 490);
    } else if (nm < 580) {
      r = (nm - 510) / (580 - 510);
      g = 1;
      b = 0;
    } else if (nm < 645) {
      r = 1;
      g = -(nm - 645) / (645 - 580);
      b = 0;
    } else {
      r = 1;
      g = 0;
      b = 0;
    }

    let factor = 1;
    if (nm < 420) factor = 0.45 + 0.55 * (nm - 380) / 40;
    else if (nm > 700) factor = 0.45 + 0.55 * (750 - nm) / 50;

    const toByte = (c) => {
      const gamma = isDark ? 0.72 : 0.92;
      const val = Math.pow(Math.max(0, c * factor), gamma);
      return Math.round((isDark ? 36 + 219 * val : 215 * val));
    };
    return `rgb(${toByte(r)}, ${toByte(g)}, ${toByte(b)})`;
  }

  /* ===================================================================
     1. M2 — Równia pochyła i tarcie (statyczne / kinetyczne)
     =================================================================== */
  function mountInclinedPlaneSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Doświadczenie · Zasady dynamiki</p>
            <h3 class="sim-title">Równia pochyła i tarcie</h3>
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
          <canvas class="sim-canvas" role="img" aria-label="Interaktywna symulacja klocka na równi pochyłej z wektorami sił oraz porównaniem tangensa kąta ze współczynnikiem tarcia"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Kąt nachylenia <i>α</i> <b class="mono" data-value="alpha" aria-hidden="true"></b></span>
            <input type="range" min="5" max="60" step="1" value="30" data-param="alpha">
          </label>
          <label class="sim-range-wrap">
            <span>Współczynnik tarcia <i>μ</i> <b class="mono" data-value="mu" aria-hidden="true"></b></span>
            <input type="range" min="0" max="0.80" step="0.01" value="0.00" data-param="mu">
          </label>
          <label class="sim-range-wrap">
            <span>Masa klocka <i>m</i> <b class="mono" data-value="mass" aria-hidden="true"></b></span>
            <input type="range" min="0.5" max="10" step="0.5" value="2.0" data-param="mass">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Przypadki kontrolne">
          <button type="button" class="sim-preset" data-preset="smooth" aria-pressed="true">Bez tarcia (30°, μ = 0)</button>
          <button type="button" class="sim-preset" data-preset="rest" aria-pressed="false">Spoczynek (20°, μ = 0,50)</button>
          <button type="button" class="sim-preset" data-preset="slide" aria-pressed="false">Zsuw z tarciem (35°, μ = 0,30)</button>
          <button type="button" class="sim-preset" data-preset="steep" aria-pressed="false">Stroma (50°, μ = 0,40)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Przyspieszenie <i>a</i></span><strong class="mono" data-result="a"></strong></div>
          <div><span>Składowa <i>F</i><sub>s</sub></span><strong class="mono" data-result="fs"></strong></div>
          <div><span>Siła nacisku <i>F</i><sub>n</sub></span><strong class="mono" data-result="fn"></strong></div>
          <div><span>Tarcie <i>T</i> / <i>T</i><sub>max</sub></span><strong class="mono" data-result="t"></strong></div>
          <div><span>Stan ruchu</span><strong data-result="state"></strong></div>
        </div>
        <p class="sim-hint">Przy <i>g</i> = 9,81 m/s² porównujemy <i>F</i><sub>s</sub> = <i>mg</i> sin <i>α</i> z <i>T</i><sub>max</sub> = <i>μmg</i> cos <i>α</i> (równoważnie: tg <i>α</i> z <i>μ</i>). Gdy tg <i>α</i> ≤ <i>μ</i>, klocek <span class="sim-ink-blue">spoczywa</span>, a tarcie statyczne równoważy składową zsuwającą (<i>T</i> = <i>F</i><sub>s</sub>). Przeciągnij wierzchołek równi, aby zmienić kąt <i>α</i>.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const alphaInput = root.querySelector('[data-param="alpha"]');
    const muInput = root.querySelector('[data-param="mu"]');
    const massInput = root.querySelector('[data-param="mass"]');
    const alphaOut = root.querySelector('[data-value="alpha"]');
    const muOut = root.querySelector('[data-value="mu"]');
    const massOut = root.querySelector('[data-value="mass"]');
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outA = root.querySelector('[data-result="a"]');
    const outFs = root.querySelector('[data-result="fs"]');
    const outFn = root.querySelector('[data-result="fn"]');
    const outT = root.querySelector('[data-result="t"]');
    const outState = root.querySelector('[data-result="state"]');

    const simState = {
      viewMode: "anim",
      playing: true,
      sFrac: 0.14,     // położenie wzdłuż równi: 0 = szczyt, 1 = podnóże
      velFrac: 0,
      holdTimer: 0,
      elapsed: 0,
      draggingApex: false
    };
    let lastGeom = null;
    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const alphaDeg = Number(alphaInput.value);
      const mu = Number(muInput.value);
      const m = Number(massInput.value);
      const rad = (alphaDeg * Math.PI) / 180;
      const sinA = Math.sin(rad);
      const cosA = Math.cos(rad);
      const tanA = Math.tan(rad);
      const Fg = m * G_ACCEL;
      const Fs = Fg * sinA;
      const Fn = Fg * cosA;
      const Tmax = mu * Fn;
      const moving = Fs > Tmax + 1e-9;
      const T = moving ? Tmax : Fs;
      const Fwyp = moving ? Fs - T : 0;
      const a = moving ? G_ACCEL * (sinA - mu * cosA) : 0;
      return { alphaDeg, mu, m, rad, sinA, cosA, tanA, Fg, Fs, Fn, Tmax, T, Fwyp, a, moving };
    }

    function syncOutputs(phys) {
      alphaOut.textContent = `${fmtPl(phys.alphaDeg, 0)}°`;
      alphaInput.setAttribute("aria-valuetext", `${fmtPl(phys.alphaDeg, 0)} stopni`);
      muOut.textContent = fmtPl(phys.mu, 2);
      muInput.setAttribute("aria-valuetext", `współczynnik tarcia ${fmtPl(phys.mu, 2)}`);
      massOut.textContent = `${fmtPl(phys.m, 1)} kg`;
      massInput.setAttribute("aria-valuetext", `${fmtPl(phys.m, 1)} kilograma`);

      outA.textContent = `${fmtHalfUp(phys.a, 2)} m/s²`;
      outFs.textContent = `${fmtPl(phys.Fs, 2)} N`;
      outFn.textContent = `${fmtPl(phys.Fn, 2)} N`;
      outT.textContent = `${fmtPl(phys.T, 2)} / ${fmtPl(phys.Tmax, 2)} N`;
      outState.textContent = phys.moving ? "zsuw (kinetyczne)" : "spoczynek (statyczne)";

      const active =
        phys.alphaDeg === 30 && Math.abs(phys.mu - 0) < 0.005 ? "smooth" :
        phys.alphaDeg === 20 && Math.abs(phys.mu - 0.5) < 0.005 ? "rest" :
        phys.alphaDeg === 35 && Math.abs(phys.mu - 0.3) < 0.005 ? "slide" :
        phys.alphaDeg === 50 && Math.abs(phys.mu - 0.4) < 0.005 ? "steep" : "";
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === active)));
    }

    function drawGaugePanel(ctx, x, y, pw, ph, phys, th) {
      ctx.save();
      ctx.fillStyle = th.plateBg;
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.fillRect(x, y, pw, ph);
      ctx.strokeRect(x + 0.5, y + 0.5, pw - 1, ph - 1);

      const pad = 12;
      const innerW = pw - pad * 2;

      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("WARUNEK RUCHU: tg α vs μ", x + pad, y + 20);

      // Pasek tg(alpha) vs mu (zakres 0 .. 1.80)
      const maxVal = 1.8;
      const barY = y + 40;
      const barH = 18;
      const toX = (v) => x + pad + Math.min(1, Math.max(0, v / maxVal)) * innerW;

      // Strefa spoczynku [0 .. mu]
      const muX = toX(phys.mu);
      ctx.fillStyle = th.isDark ? "rgba(88,166,255,0.22)" : "rgba(27,77,110,0.16)";
      ctx.fillRect(x + pad, barY, muX - (x + pad), barH);
      // Strefa zsuwu [mu .. max]
      ctx.fillStyle = th.isDark ? "rgba(240,113,82,0.18)" : "rgba(184,59,36,0.12)";
      ctx.fillRect(muX, barY, x + pad + innerW - muX, barH);
      ctx.strokeStyle = th.lineSep;
      ctx.strokeRect(x + pad, barY, innerW, barH);

      // Pionowy próg mu
      ctx.strokeStyle = th.goldCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(muX, barY - 4);
      ctx.lineTo(muX, barY + barH + 4);
      ctx.stroke();

      // Znacznik tg(alpha)
      const tanX = toX(phys.tanA);
      ctx.fillStyle = phys.moving ? th.heatCol : th.blueCol;
      ctx.beginPath();
      ctx.moveTo(tanX, barY + barH + 2);
      ctx.lineTo(tanX - 5, barY + barH + 10);
      ctx.lineTo(tanX + 5, barY + barH + 10);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = phys.moving ? th.heatCol : th.blueCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tanX, barY);
      ctx.lineTo(tanX, barY + barH);
      ctx.stroke();

      ctx.font = "10.5px Consolas, monospace";
      ctx.fillStyle = th.inkSubtle;
      ctx.textAlign = "left";
      ctx.fillText("0", x + pad, barY - 6);
      ctx.textAlign = "right";
      ctx.fillText("1,80", x + pad + innerW, barY - 6);

      ctx.font = "700 11px Consolas, monospace";
      ctx.fillStyle = phys.moving ? th.heatCol : th.blueCol;
      ctx.textAlign = "left";
      ctx.fillText(`tg α = ${fmtPl(phys.tanA, 3)}`, x + pad, barY + barH + 26);
      ctx.fillStyle = th.goldCol;
      ctx.textAlign = "right";
      ctx.fillText(`μ = ${fmtPl(phys.mu, 2)}`, x + pad + innerW, barY + barH + 26);

      // Porównanie sił słupkami
      const listY = barY + barH + 46;
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("BILANS SIŁ WZDŁUŻ RÓWNI", x + pad, listY);

      const fRef = Math.max(phys.Fg, 1);
      const rows = [
        { base: "F", sub: "s", tail: " = mg sin α", val: phys.Fs, col: th.heatCol },
        { base: "T", sub: "max", tail: " = μFₙ", val: phys.Tmax, col: th.inkSubtle },
        { base: "T", sub: "", tail: phys.moving ? " (kin.)" : " (stat.)", val: phys.T, col: th.goldCol },
        { base: "F", sub: "wyp", tail: "", val: phys.Fwyp, col: th.greenCol }
      ];

      const badgeH = 26;
      const badgeGap = 12;
      const availListH = ph - (listY - y) - 18 - badgeH - badgeGap - 10;
      const rowH = Math.max(24, Math.min(30, availListH / rows.length));
      rows.forEach((row, i) => {
        const ry = listY + 12 + i * rowH;
        ctx.font = "11px Consolas, monospace";
        ctx.fillStyle = th.inkMain;
        ctx.textAlign = "left";
        const bwBase = ctx.measureText(row.base).width;
        ctx.fillText(row.base, x + pad, ry + 10);
        let tailX = x + pad + bwBase;
        if (row.sub) {
          ctx.font = "8.5px Consolas, monospace";
          const bwSub = ctx.measureText(row.sub).width;
          ctx.fillText(row.sub, tailX, ry + 12.5);
          tailX += bwSub;
        }
        if (row.tail) {
          ctx.font = "11px Consolas, monospace";
          ctx.fillText(row.tail, tailX, ry + 10);
        }
        ctx.font = "11px Consolas, monospace";
        ctx.textAlign = "right";
        ctx.fillText(`${fmtPl(row.val, 1)} N`, x + pad + innerW, ry + 10);

        const trackY = ry + 15;
        ctx.fillStyle = th.gridCol;
        ctx.fillRect(x + pad, trackY, innerW, 5);
        ctx.fillStyle = row.col;
        const bw = Math.max(0, Math.min(1, row.val / fRef)) * innerW;
        ctx.fillRect(x + pad, trackY, bw, 5);
      });

      // Etykieta statusu na dole
      const badgeY = y + ph - badgeH - 10;
      ctx.fillStyle = phys.moving
        ? (th.isDark ? "rgba(240,113,82,0.18)" : "rgba(184,59,36,0.11)")
        : (th.isDark ? "rgba(88,166,255,0.18)" : "rgba(27,77,110,0.11)");
      ctx.fillRect(x + pad, badgeY, innerW, badgeH);
      ctx.strokeStyle = phys.moving ? th.heatCol : th.blueCol;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + pad, badgeY, innerW, badgeH);

      ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
      ctx.fillStyle = phys.moving ? th.heatCol : th.blueCol;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        phys.moving ? `ZSUW · a = ${fmtHalfUp(phys.a, 2)} m/s²` : "SPOCZYNEK · T = Fₛ (a = 0)",
        x + pw / 2,
        badgeY + badgeH / 2
      );
      ctx.restore();
    }

    function draw() {
      if (stopped) return;
      const phys = computePhysics();
      syncOutputs(phys);
      const th = courseTheme();
      const widthCss = canvas.getBoundingClientRect().width;
      const stacked = widthCss < 610;
      const fitted = fitCanvas(canvas, stacked ? 565 : 320);
      if (!fitted) return;
      const { ctx, w, h } = fitted;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

      const rampBoxW = stacked ? w - 16 : Math.round(w * 0.65);
      const rampBoxH = stacked ? 255 : h - 16;
      const rampX0 = 8;
      const rampY0 = 8;

      if (stacked) {
        drawGaugePanel(ctx, 12, rampY0 + rampBoxH + 10, w - 24, h - rampBoxH - 28, phys, th);
      } else {
        drawGaugePanel(ctx, rampX0 + rampBoxW + 8, 12, w - rampBoxW - 28, h - 24, phys, th);
      }

      // Obliczenie geometrii trójkąta równi
      const baseY = rampY0 + rampBoxH - 28;
      const leftX = rampX0 + 38;
      const maxBaseW = rampBoxW - 88;
      const maxH = rampBoxH - 72;
      let triBase = maxBaseW;
      let triH = triBase * Math.tan(phys.rad);
      if (triH > maxH) {
        triH = maxH;
        triBase = triH / Math.tan(phys.rad);
      }
      const rightX = leftX + triBase;
      const apexX = leftX;
      const apexY = baseY - triH;
      const slopeLen = Math.hypot(triBase, triH);

      lastGeom = { leftX, rightX, baseY, apexX, apexY, triBase };

      // Tytuł
      ctx.fillStyle = th.inkMuted;
      ctx.font = "600 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("RÓWNIA POCHYŁA · ROZKŁAD SIŁ", rampX0 + 10, rampY0 + 18);

      // Wypełnienie klina równi
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(leftX, baseY);
      ctx.lineTo(rightX, baseY);
      ctx.lineTo(apexX, apexY);
      ctx.closePath();
      ctx.fillStyle = th.isDark ? "rgba(255,255,255,0.05)" : "rgba(23,22,20,0.05)";
      ctx.fill();
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Kreskowanie podstawy
      drawHatchLine(ctx, leftX - 18, baseY, rightX + 26, baseY, th, 1);

      // Łuk kąta alpha przy prawym narożniku
      const arcR = Math.min(44, triBase * 0.25);
      ctx.beginPath();
      ctx.arc(rightX, baseY, arcR, Math.PI, Math.PI + phys.rad, false);
      ctx.strokeStyle = th.goldCol;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      const midA = Math.PI + phys.rad * 0.5;
      drawHaloText(
        ctx,
        `α = ${phys.alphaDeg}°`,
        rightX + Math.cos(midA) * (arcR + 24) - 6,
        baseY + Math.sin(midA) * (arcR + 12) + 2,
        th.goldCol,
        th.surfaceBg,
        "700 11px Consolas, monospace",
        "center",
        "middle"
      );

      // Uchwyt przeciągania wierzchołka równi
      ctx.beginPath();
      ctx.arc(apexX, apexY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = th.goldCol;
      ctx.fill();
      ctx.strokeStyle = th.surfaceBg;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Wektory jednostkowe wzdłuż równi (w dół: t) i prostopadle (w górę od równi: n)
      const tx = Math.cos(phys.rad);
      const ty = Math.sin(phys.rad);
      const nx = Math.sin(phys.rad);
      const ny = -Math.cos(phys.rad);

      // Położenie klocka
      const blockW = 40;
      const blockH = 26;
      const sShow = simState.viewMode === "static" ? 0.44 : simState.sFrac;
      const sMinPx = blockW * 0.72;
      const sMaxPx = Math.max(sMinPx + 10, slopeLen - blockW * 0.78);
      const sPx = sMinPx + sShow * (sMaxPx - sMinPx);

      const footX = apexX + tx * sPx;
      const footY = apexY + ty * sPx;
      const cx = footX + nx * (blockH / 2);
      const cy = footY + ny * (blockH / 2);

      // Znaczniki startowe toru w animacji
      if (simState.viewMode === "anim" && phys.moving) {
        const startX = apexX + tx * sMinPx + nx * (blockH * 0.15);
        const startY = apexY + ty * sMinPx + ny * (blockH * 0.15);
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = th.greenCol;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(footX + nx * (blockH * 0.15), footY + ny * (blockH * 0.15));
        ctx.stroke();
        ctx.restore();
      }

      // Klocek (obrócony zgodnie z równią)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(phys.rad);
      ctx.fillStyle = th.isDark ? "rgba(88,166,255,0.28)" : "rgba(27,77,110,0.20)";
      ctx.strokeStyle = th.blueCol;
      ctx.lineWidth = 2;
      ctx.fillRect(-blockW / 2, -blockH / 2, blockW, blockH);
      ctx.strokeRect(-blockW / 2, -blockH / 2, blockW, blockH);
      ctx.restore();

      // Etykieta masy nad klockiem (nie koliduje z punktem przyłożenia sił)
      drawHaloText(
        ctx,
        `${fmtPl(phys.m, 1)} kg`,
        cx + nx * (blockH * 0.92),
        cy + ny * (blockH * 0.92) - 4,
        th.blueCol,
        th.surfaceBg,
        "700 10px Consolas, monospace",
        "center",
        "bottom"
      );

      // Środek masy jako punkt przyłożenia sił
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = th.inkMain;
      ctx.fill();

      // Skalowanie wektorów sił (proportionalne do siły ciężkości, ale czytelne dla każdej masy)
      const vecScale = 76 / Math.max(phys.Fg, 1e-3);
      const lenFg = phys.Fg * vecScale;
      const lenFs = phys.Fs * vecScale;
      const lenFn = phys.Fn * vecScale;
      const lenT = phys.T * vecScale;
      const lenFwyp = phys.Fwyp * vecScale;

      // Pomocniczy prostokąt rozkładu Fg na Fs i Fn
      const fgEndX = cx;
      const fgEndY = cy + lenFg;
      const fsEndX = cx + tx * lenFs;
      const fsEndY = cy + ty * lenFs;
      const fnEndX = cx - nx * lenFn;
      const fnEndY = cy - ny * lenFn;

      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = th.inkSubtle;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(fgEndX, fgEndY);
      ctx.lineTo(fsEndX, fsEndY);
      ctx.moveTo(fgEndX, fgEndY);
      ctx.lineTo(fnEndX, fnEndY);
      ctx.stroke();
      ctx.restore();

      // Wektory sił
      // 1. Fg pionowo w dół
      drawArrow(ctx, cx, cy, fgEndX, fgEndY, th.inkMain, 2.2);
      drawHaloSubText(ctx, "F", "g", fgEndX - 10, fgEndY + 2, th.inkMain, th.surfaceBg, "italic 700 12px Georgia,serif", "700 9px Georgia,serif", "right", "middle");

      // 2. Fn prostopadle do równi (składowa dociskająca w stronę podłoża)
      drawArrow(ctx, cx, cy, fnEndX, fnEndY, th.blueCol, 2.3);
      drawHaloSubText(ctx, "F", "n", fnEndX - nx * 10 - tx * 10, fnEndY - ny * 10 - ty * 10, th.blueCol, th.surfaceBg, "italic 700 12px Georgia,serif", "700 9px Georgia,serif", "center", "middle");

      // 3. Fs wzdłuż równi w dół
      drawArrow(ctx, cx, cy, fsEndX, fsEndY, th.heatCol, 2.6);
      drawHaloSubText(ctx, "F", "s", fsEndX + tx * 12 + nx * 9, fsEndY + ty * 12 + ny * 9, th.heatCol, th.surfaceBg, "italic 700 12px Georgia,serif", "700 9px Georgia,serif", "center", "middle");

      // 4. T wzdłuż równi w górę (zaczepiona przy powierzchni styku, by była dobrze widoczna)
      if (lenT >= 4) {
        const tStartX = footX + nx * 2;
        const tStartY = footY + ny * 2;
        const tEndX = tStartX - tx * lenT;
        const tEndY = tStartY - ty * lenT;
        drawArrow(ctx, tStartX, tStartY, tEndX, tEndY, th.goldCol, 2.6);
        drawHaloText(ctx, "T", tEndX - tx * 10 + nx * 11, tEndY - ty * 10 + ny * 11, th.goldCol, th.surfaceBg, "italic 700 12px Georgia,serif", "center", "middle");
      }

      // 5. Fwyp (gdy klocek rusza) — nieco nad klockiem, równolegle do równi
      if (phys.moving && lenFwyp >= 5) {
        const fwStartX = cx + nx * (blockH * 1.18);
        const fwStartY = cy + ny * (blockH * 1.18);
        const fwEndX = fwStartX + tx * lenFwyp;
        const fwEndY = fwStartY + ty * lenFwyp;
        drawArrow(ctx, fwStartX, fwStartY, fwEndX, fwEndY, th.greenCol, 2.6);
        drawHaloSubText(
          ctx,
          "F",
          "wyp",
          fwEndX + tx * 12 + nx * 5,
          fwEndY + ty * 12 + ny * 5,
          th.greenCol,
          th.surfaceBg,
          "italic 700 11.5px Georgia,serif",
          "700 8.5px Consolas, monospace",
          "left",
          "middle"
        );
      }

      // Mały wskaźnik prędkości w animacji
      if (simState.viewMode === "anim") {
        const vPhys = phys.moving ? phys.a * simState.elapsed : 0;
        ctx.fillStyle = th.inkMuted;
        ctx.font = "11px Consolas, monospace";
        ctx.textAlign = "right";
        ctx.fillText(`v = ${fmtPl(vPhys, 2)} m/s`, rampX0 + rampBoxW - 10, rampY0 + 18);
      }

      ctx.restore();
    }

    function resetMotion() {
      simState.sFrac = 0.08;
      simState.velFrac = 0;
      simState.holdTimer = 0;
      simState.elapsed = 0;
    }

    function tick(ts) {
      if (stopped) return;
      if (lastTs == null) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (simState.viewMode === "anim" && simState.playing) {
        const phys = computePhysics();
        if (phys.moving) {
          if (simState.holdTimer > 0) {
            simState.holdTimer -= dt;
            if (simState.holdTimer <= 0) resetMotion();
          } else {
            // Prędkość znormalizowana do długości równi (przyjemne tempo dydaktyczne)
            const aNorm = phys.a * 0.24;
            simState.velFrac += aNorm * dt;
            simState.sFrac += simState.velFrac * dt;
            simState.elapsed += dt;
            if (simState.sFrac >= 0.96) {
              simState.sFrac = 0.96;
              simState.holdTimer = 0.55;
            }
          }
          draw();
        } else {
          // Przy spoczynku utrzymuj klocek nieruchomo
          if (simState.velFrac !== 0) {
            simState.velFrac = 0;
            simState.elapsed = 0;
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    function applyPreset(name) {
      if (name === "smooth") {
        alphaInput.value = "30";
        muInput.value = "0.00";
        massInput.value = "2.0";
      } else if (name === "rest") {
        alphaInput.value = "20";
        muInput.value = "0.50";
        massInput.value = "2.0";
      } else if (name === "slide") {
        alphaInput.value = "35";
        muInput.value = "0.30";
        massInput.value = "4.0";
      } else if (name === "steep") {
        alphaInput.value = "50";
        muInput.value = "0.40";
        massInput.value = "3.0";
      }
      resetMotion();
      draw();
    }

    presetBtns.forEach((btn) => btn.addEventListener("click", () => applyPreset(btn.dataset.preset)));
    [alphaInput, muInput, massInput].forEach((inp) => {
      inp.addEventListener("input", () => {
        resetMotion();
        draw();
      });
    });

    // Przeciąganie wierzchołka równi do zmiany kąta alpha
    function updateAlphaFromPointer(e) {
      if (!lastGeom) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const dx = Math.max(40, lastGeom.rightX - px);
      const dy = Math.max(5, lastGeom.baseY - py);
      const deg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
      alphaInput.value = String(Math.max(5, Math.min(60, deg)));
      resetMotion();
      draw();
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (!lastGeom) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (Math.hypot(px - lastGeom.apexX, py - lastGeom.apexY) < 28) {
        simState.draggingApex = true;
        canvas.setPointerCapture(e.pointerId);
        updateAlphaFromPointer(e);
      }
    });
    canvas.addEventListener("pointermove", (e) => {
      if (simState.draggingApex) {
        updateAlphaFromPointer(e);
      } else if (lastGeom) {
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        canvas.style.cursor = Math.hypot(px - lastGeom.apexX, py - lastGeom.apexY) < 28 ? "ns-resize" : "default";
      }
    });
    canvas.addEventListener("pointerup", (e) => {
      if (simState.draggingApex) {
        simState.draggingApex = false;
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
        applyPreset("smooth");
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
     2. FO02 — Załamanie światła i całkowite wewnętrzne odbicie
     =================================================================== */
  function mountRefractionSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Doświadczenie · Optyka geometryczna</p>
            <h3 class="sim-title">Załamanie światła i całkowite wewnętrzne odbicie</h3>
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
          <canvas class="sim-canvas" role="img" aria-label="Interaktywna symulacja prawa Snella, odbicia Fresnela oraz całkowitego wewnętrznego odbicia na granicy dwóch ośrodków"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Kąt padania <i>α</i> <b class="mono" data-value="alpha" aria-hidden="true"></b></span>
            <input type="range" min="0" max="88" step="1" value="30" data-param="alpha">
          </label>
          <label class="sim-range-wrap">
            <span>Ośrodek 1: <i>n</i><sub>1</sub> <b class="mono" data-value="n1" aria-hidden="true"></b></span>
            <input type="range" min="1.00" max="2.00" step="0.01" value="1.00" data-param="n1">
          </label>
          <label class="sim-range-wrap">
            <span>Ośrodek 2: <i>n</i><sub>2</sub> <b class="mono" data-value="n2" aria-hidden="true"></b></span>
            <input type="range" min="1.00" max="2.00" step="0.01" value="1.50" data-param="n2">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Szybkie ośrodki 1">
          <span style="font-size:12px;color:var(--muted);align-self:center;margin-right:2px;"><i>n</i><sub>1</sub>:</span>
          <button type="button" class="sim-preset" data-n1="1.00" aria-pressed="true">Powietrze (1,00)</button>
          <button type="button" class="sim-preset" data-n1="1.33" aria-pressed="false">Woda (1,33)</button>
          <button type="button" class="sim-preset" data-n1="1.50" aria-pressed="false">Szkło (1,50)</button>
        </div>
        <div class="sim-presets" role="group" aria-label="Przypadki kontrolne">
          <button type="button" class="sim-preset" data-preset="air-glass" aria-pressed="true">Powietrze → szkło (30°)</button>
          <button type="button" class="sim-preset" data-preset="glass-air" aria-pressed="false">Szkło → powietrze (30°)</button>
          <button type="button" class="sim-preset" data-preset="tir" aria-pressed="false">CWO: szkło → powietrze (45°)</button>
          <button type="button" class="sim-preset" data-preset="water-crit" aria-pressed="false">Woda → powietrze (49°)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Kąt załamania <i>β</i></span><strong class="mono" data-result="beta"></strong></div>
          <div><span>Kąt graniczny <i>α</i><sub>gr</sub></span><strong class="mono" data-result="crit"></strong></div>
          <div><span>Odbicie <i>R</i> (Fresnel)</span><strong class="mono" data-result="refl"></strong></div>
          <div><span>Stosunek <i>v</i><sub>2</sub>/<i>v</i><sub>1</sub></span><strong class="mono" data-result="vratio"></strong></div>
          <div><span>Zjawisko</span><strong data-result="state"></strong></div>
        </div>
        <p class="sim-hint">Prawo Snella: <i>n</i><sub>1</sub> sin <i>α</i> = <i>n</i><sub>2</sub> sin <i>β</i>. W ośrodku gęstszym impulsy świetlne poruszają się wolniej (<i>v</i> = <i>c</i>/<i>n</i>). Gdy <i>n</i><sub>1</sub> &gt; <i>n</i><sub>2</sub> i <i>α</i> ≥ <i>α</i><sub>gr</sub> = arcsin(<i>n</i><sub>2</sub>/<i>n</i><sub>1</sub>), zachodzi <span class="sim-ink-heat">całkowite wewnętrzne odbicie</span> — brak promienia załamanego. Przeciągnij promień padający w górnym ośrodku, aby zmienić kąt <i>α</i>.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const alphaInput = root.querySelector('[data-param="alpha"]');
    const n1Input = root.querySelector('[data-param="n1"]');
    const n2Input = root.querySelector('[data-param="n2"]');
    const alphaOut = root.querySelector('[data-value="alpha"]');
    const n1Out = root.querySelector('[data-value="n1"]');
    const n2Out = root.querySelector('[data-value="n2"]');
    const n1Btns = [...root.querySelectorAll("[data-n1]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outBeta = root.querySelector('[data-result="beta"]');
    const outCrit = root.querySelector('[data-result="crit"]');
    const outRefl = root.querySelector('[data-result="refl"]');
    const outVRatio = root.querySelector('[data-result="vratio"]');
    const outState = root.querySelector('[data-result="state"]');

    const simState = {
      viewMode: "anim",
      playing: true,
      clock: 0,
      dragging: false
    };
    let lastGeom = null;
    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function mediumName(n) {
      if (Math.abs(n - 1.0) < 0.015) return "powietrze";
      if (Math.abs(n - 1.33) < 0.025) return "woda";
      if (Math.abs(n - 1.5) < 0.03) return "szkło";
      return "ośrodek";
    }

    function computePhysics() {
      const alphaDeg = Number(alphaInput.value);
      const n1 = Number(n1Input.value);
      const n2 = Number(n2Input.value);
      const alphaRad = (alphaDeg * Math.PI) / 180;
      const sinA = Math.sin(alphaRad);
      const cosA = Math.cos(alphaRad);
      const hasCrit = n1 > n2 + 1e-6;
      const alphaCritDeg = hasCrit ? (Math.asin(Math.min(1, n2 / n1)) * 180) / Math.PI : null;
      const sinBeta = (n1 / n2) * sinA;
      const isTIR = hasCrit && sinBeta >= 1 - 1e-9;
      let betaRad = null;
      let betaDeg = null;
      let R = 1;
      if (!isTIR) {
        betaRad = Math.asin(Math.min(1, sinBeta));
        betaDeg = (betaRad * 180) / Math.PI;
        const cosB = Math.cos(betaRad);
        const rs = (n1 * cosA - n2 * cosB) / (n1 * cosA + n2 * cosB);
        const rp = (n1 * cosB - n2 * cosA) / (n1 * cosB + n2 * cosA);
        R = Math.min(1, Math.max(0, 0.5 * (rs * rs + rp * rp)));
      }
      return { alphaDeg, alphaRad, n1, n2, hasCrit, alphaCritDeg, isTIR, betaRad, betaDeg, R, vRatio: n1 / n2 };
    }

    function syncOutputs(phys) {
      alphaOut.textContent = `${fmtPl(phys.alphaDeg, 0)}°`;
      alphaInput.setAttribute("aria-valuetext", `${fmtPl(phys.alphaDeg, 0)} stopni`);
      n1Out.textContent = fmtPl(phys.n1, 2);
      n2Out.textContent = fmtPl(phys.n2, 2);

      n1Btns.forEach((b) => b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.n1) - phys.n1) < 0.005)));

      outBeta.textContent = phys.isTIR ? "brak (CWO)" : `${fmtPl(phys.betaDeg, 1)}°`;
      outCrit.textContent = phys.hasCrit ? `${fmtPl(phys.alphaCritDeg, 1)}°` : "brak (n₁ ≤ n₂)";
      outRefl.textContent = `${fmtPl(phys.R * 100, 0)}%`;
      outVRatio.textContent = fmtPl(phys.vRatio, 2);
      outState.textContent = phys.isTIR ? "całkowite wewn. odbicie" : "odbicie i załamanie";

      const active =
        phys.alphaDeg === 30 && Math.abs(phys.n1 - 1.0) < 0.005 && Math.abs(phys.n2 - 1.5) < 0.005 ? "air-glass" :
        phys.alphaDeg === 30 && Math.abs(phys.n1 - 1.5) < 0.005 && Math.abs(phys.n2 - 1.0) < 0.005 ? "glass-air" :
        phys.alphaDeg === 45 && Math.abs(phys.n1 - 1.5) < 0.005 && Math.abs(phys.n2 - 1.0) < 0.005 ? "tir" :
        phys.alphaDeg === 49 && Math.abs(phys.n1 - 1.33) < 0.005 && Math.abs(phys.n2 - 1.0) < 0.005 ? "water-crit" : "";
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === active)));
    }

    function drawWaveFronts(ctx, x1, y1, x2, y2, spacingPx, phasePx, halfW, col, alpha) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 6 || alpha <= 0.02) return;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      const start = ((phasePx % spacingPx) + spacingPx) % spacingPx;
      ctx.save();
      ctx.strokeStyle = col;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.6;
      for (let s = start; s < len - 4; s += spacingPx) {
        const px = x1 + ux * s;
        const py = y1 + uy * s;
        ctx.beginPath();
        ctx.moveTo(px - nx * halfW, py - ny * halfW);
        ctx.lineTo(px + nx * halfW, py + ny * halfW);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawAngleArc(ctx, cx, cy, r, aStart, aEnd, anticlockwise, color, label) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, aStart, aEnd, anticlockwise);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.7;
      ctx.stroke();
      let delta = aEnd - aStart;
      if (anticlockwise) {
        while (delta > 0) delta -= Math.PI * 2;
      } else {
        while (delta < 0) delta += Math.PI * 2;
      }
      const mid = aStart + delta * 0.5;
      drawHaloText(
        ctx,
        label,
        cx + Math.cos(mid) * (r + 16),
        cy + Math.sin(mid) * (r + 14),
        color,
        courseTheme().surfaceBg,
        "700 11px Consolas, monospace",
        "center",
        "middle"
      );
      ctx.restore();
    }

    function draw() {
      if (stopped) return;
      const phys = computePhysics();
      syncOutputs(phys);
      const th = courseTheme();
      const mobile = canvas.getBoundingClientRect().width < 520;
      const fitted = fitCanvas(canvas, mobile ? 320 : 310);
      if (!fitted) return;
      const { ctx, w, h } = fitted;

      const cx = w * 0.5;
      const cy = h * 0.5;
      const rayLen = Math.min(w * 0.44, h * 0.46) + 12;
      lastGeom = { cx, cy };

      ctx.clearRect(0, 0, w, h);

      // Tło ośrodka 1 (góra) i ośrodka 2 (dół) — gęstość optyczna widoczna jako nasycenie
      const d1 = Math.max(0, phys.n1 - 1);
      const d2 = Math.max(0, phys.n2 - 1);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);
      if (d1 > 0.005) {
        ctx.fillStyle = th.isDark
          ? `rgba(88,166,255,${(d1 * 0.24).toFixed(3)})`
          : `rgba(27,77,110,${(d1 * 0.16).toFixed(3)})`;
        ctx.fillRect(0, 0, w, cy);
      }
      if (d2 > 0.005) {
        ctx.fillStyle = th.isDark
          ? `rgba(88,166,255,${(d2 * 0.24).toFixed(3)})`
          : `rgba(27,77,110,${(d2 * 0.16).toFixed(3)})`;
        ctx.fillRect(0, cy, w, h - cy);
      }

      // Ramka
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

      // Granica ośrodków
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(w, cy);
      ctx.stroke();

      // Normalna przerywana
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = th.inkSubtle;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(cx, 18);
      ctx.lineTo(cx, h - 18);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = th.inkSubtle;
      ctx.font = "10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("normalna", cx + 6, 28);

      // Strefa kąta granicznego (gdy n1 > n2)
      if (phys.hasCrit) {
        const critRad = (phys.alphaCritDeg * Math.PI) / 180;
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = th.heatCol;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx - Math.sin(critRad) * (rayLen * 0.85), cy - Math.cos(critRad) * (rayLen * 0.85));
        ctx.stroke();
        ctx.restore();
        const lx = cx - Math.sin(critRad) * (rayLen * 0.9);
        const ly = cy - Math.cos(critRad) * (rayLen * 0.9);
        drawHaloText(
          ctx,
          `α(gr) = ${fmtPl(phys.alphaCritDeg, 1)}°`,
          Math.max(58, Math.min(w - 58, lx)),
          Math.max(20, ly - 6),
          th.heatCol,
          th.surfaceBg,
          "700 10.5px Consolas, monospace",
          "center",
          "bottom"
        );
      }

      // Etykiety ośrodków
      ctx.font = "700 11.5px Segoe UI, system-ui, sans-serif";
      ctx.fillStyle = th.inkMain;
      ctx.textAlign = "left";
      ctx.fillText(`Ośrodek 1: ${mediumName(phys.n1)} (n₁ = ${fmtPl(phys.n1, 2)})`, 14, 22);
      ctx.fillText(`Ośrodek 2: ${mediumName(phys.n2)} (n₂ = ${fmtPl(phys.n2, 2)})`, 14, h - 14);

      const sinA = Math.sin(phys.alphaRad);
      const cosA = Math.cos(phys.alphaRad);
      const incX = cx - sinA * rayLen;
      const incY = cy - cosA * rayLen;
      const reflX = cx + sinA * rayLen;
      const reflY = cy - cosA * rayLen;

      // Długości fal (czół) proporcjonalne do 1/n, prędkość fazowa c/n
      const lam0 = 28;
      const sp1 = lam0 / phys.n1;
      const sp2 = lam0 / phys.n2;
      const baseSpeed = 38;
      const ph1 = simState.viewMode === "anim" ? simState.clock * (baseSpeed / phys.n1) : 0;
      const ph2 = simState.viewMode === "anim" ? simState.clock * (baseSpeed / phys.n2) : 0;

      // Promień padający (zawsze 100%)
      const rayCol = th.goldCol;
      ctx.save();
      ctx.strokeStyle = rayCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(incX, incY);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      ctx.restore();
      drawArrow(ctx, incX, incY, (incX + cx) * 0.5, (incY + cy) * 0.5, rayCol, 2.5);
      drawWaveFronts(ctx, incX, incY, cx, cy, sp1, ph1, 9, rayCol, 0.55);

      // Promień odbity (jasność i grubość rosną z R)
      const reflAlpha = phys.isTIR ? 1 : Math.max(0.22, Math.min(1, 0.18 + Math.sqrt(phys.R) * 0.85));
      const reflCol = phys.isTIR ? th.heatCol : th.goldCol;
      ctx.save();
      ctx.globalAlpha = reflAlpha;
      ctx.strokeStyle = reflCol;
      ctx.lineWidth = phys.isTIR ? 3.2 : 1.4 + phys.R * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(reflX, reflY);
      ctx.stroke();
      ctx.restore();
      if (reflAlpha > 0.25) {
        drawArrow(ctx, cx, cy, cx + (reflX - cx) * 0.58, cy + (reflY - cy) * 0.58, reflCol, 2.2);
      }
      drawWaveFronts(ctx, cx, cy, reflX, reflY, sp1, ph1, 8, reflCol, reflAlpha * 0.55);

      // Promień załamany (tylko gdy NIE zachodzi CWO)
      if (!phys.isTIR) {
        const sinB = Math.sin(phys.betaRad);
        const cosB = Math.cos(phys.betaRad);
        const refrX = cx + sinB * rayLen;
        const refrY = cy + cosB * rayLen;
        const transAlpha = Math.max(0.25, Math.min(1, 1 - phys.R * 0.85));
        const refrCol = th.blueCol;
        ctx.save();
        ctx.globalAlpha = transAlpha;
        ctx.strokeStyle = refrCol;
        ctx.lineWidth = 1.6 + (1 - phys.R) * 1.8;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(refrX, refrY);
        ctx.stroke();
        ctx.restore();
        drawArrow(ctx, cx, cy, cx + (refrX - cx) * 0.58, cy + (refrY - cy) * 0.58, refrCol, 2.3);
        drawWaveFronts(ctx, cx, cy, refrX, refrY, sp2, ph2, 9, refrCol, transAlpha * 0.6);

        if (phys.betaDeg >= 2) {
          drawAngleArc(ctx, cx, cy, 46, Math.PI * 0.5, Math.PI * 0.5 - phys.betaRad, true, refrCol, `β = ${fmtPl(phys.betaDeg, 1)}°`);
        }
      } else {
        // Wyraźny komunikat CWO w dolnym ośrodku
        const bw = Math.min(310, w - 40);
        const bx = cx - bw / 2;
        const by = cy + Math.max(26, (h - cy) * 0.36);
        ctx.save();
        ctx.fillStyle = th.isDark ? "rgba(240,113,82,0.18)" : "rgba(184,59,36,0.11)";
        ctx.strokeStyle = th.heatCol;
        ctx.lineWidth = 1.4;
        ctx.fillRect(bx, by, bw, 36);
        ctx.strokeRect(bx, by, bw, 36);
        ctx.fillStyle = th.heatCol;
        ctx.font = "700 11.5px Segoe UI, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("CAŁKOWITE WEWNĘTRZNE ODBICIE (100%)", cx, by + 18);
        ctx.restore();
      }

      // Łuk kąta padania α
      if (phys.alphaDeg >= 2) {
        drawAngleArc(ctx, cx, cy, 46, -Math.PI * 0.5, -Math.PI * 0.5 - phys.alphaRad, true, rayCol, `α = ${phys.alphaDeg}°`);
      }

      // Punkt padania
      ctx.beginPath();
      ctx.arc(cx, cy, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = th.inkMain;
      ctx.fill();

      // Etykieta prędkości
      ctx.font = "10.5px Consolas, monospace";
      ctx.fillStyle = th.inkMuted;
      ctx.textAlign = "right";
      ctx.fillText(`v₁ = ${fmtPl(1 / phys.n1, 2)} c`, w - 14, 22);
      ctx.fillText(`v₂ = ${fmtPl(1 / phys.n2, 2)} c`, w - 14, h - 14);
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
      if (name === "air-glass") {
        n1Input.value = "1.00";
        n2Input.value = "1.50";
        alphaInput.value = "30";
      } else if (name === "glass-air") {
        n1Input.value = "1.50";
        n2Input.value = "1.00";
        alphaInput.value = "30";
      } else if (name === "tir") {
        n1Input.value = "1.50";
        n2Input.value = "1.00";
        alphaInput.value = "45";
      } else if (name === "water-crit") {
        n1Input.value = "1.33";
        n2Input.value = "1.00";
        alphaInput.value = "49";
      }
      draw();
    }

    n1Btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        n1Input.value = btn.dataset.n1;
        draw();
      });
    });
    presetBtns.forEach((btn) => btn.addEventListener("click", () => applyPreset(btn.dataset.preset)));
    [alphaInput, n1Input, n2Input].forEach((inp) => inp.addEventListener("input", draw));

    // Przeciąganie promienia padającego w górnym ośrodku
    function updateAngleFromPointer(e) {
      if (!lastGeom) return;
      const rect = canvas.getBoundingClientRect();
      const dx = lastGeom.cx - (e.clientX - rect.left);
      const dy = lastGeom.cy - (e.clientY - rect.top);
      if (dy <= 4) return;
      const deg = Math.round((Math.atan2(Math.abs(dx), dy) * 180) / Math.PI);
      alphaInput.value = String(Math.max(0, Math.min(88, deg)));
      draw();
    }

    canvas.style.cursor = "crosshair";
    canvas.addEventListener("pointerdown", (e) => {
      simState.dragging = true;
      canvas.setPointerCapture(e.pointerId);
      updateAngleFromPointer(e);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (simState.dragging) updateAngleFromPointer(e);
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
        simState.clock = 0;
        applyPreset("air-glass");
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
     3. FA01 — Widmo wodoru i przeskoki elektronu (model Bohra)
     =================================================================== */
  function mountBohrSpectrumSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Doświadczenie · Model Bohra</p>
            <h3 class="sim-title">Widmo wodoru i przeskoki elektronu</h3>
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
          <canvas class="sim-canvas" role="img" aria-label="Orbity Bohra atomu wodoru, diagram poziomów energetycznych oraz widmo liniowe serii Balmera"></canvas>
        </div>
        <div class="sim-presets" role="group" aria-label="Poziom początkowy n_i">
          <span style="font-size:12px;color:var(--muted);align-self:center;min-width:118px;">Poziom startowy <i>n</i><sub>i</sub>:</span>
          ${[1, 2, 3, 4, 5, 6].map((n) => `<button type="button" class="sim-preset" data-ni="${n}" aria-pressed="${n === 3}">n = ${n}</button>`).join("")}
        </div>
        <div class="sim-presets" role="group" aria-label="Poziom końcowy n_k">
          <span style="font-size:12px;color:var(--muted);align-self:center;min-width:118px;">Poziom końcowy <i>n</i><sub>k</sub>:</span>
          ${[1, 2, 3, 4, 5, 6].map((n) => `<button type="button" class="sim-preset" data-nk="${n}" aria-pressed="${n === 2}">n = ${n}</button>`).join("")}
        </div>
        <div class="sim-presets" role="group" aria-label="Szybkie przejścia">
          <button type="button" class="sim-preset" data-preset="ha" aria-pressed="true">H<sub>α</sub> (3→2)</button>
          <button type="button" class="sim-preset" data-preset="hb" aria-pressed="false">H<sub>β</sub> (4→2)</button>
          <button type="button" class="sim-preset" data-preset="hg" aria-pressed="false">H<sub>γ</sub> (5→2)</button>
          <button type="button" class="sim-preset" data-preset="ly" aria-pressed="false">Lyman (2→1)</button>
          <button type="button" class="sim-preset" data-preset="abs" aria-pressed="false">Absorpcja (2→3)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Typ przejścia</span><strong data-result="type"></strong></div>
          <div><span>Energia fotonu Δ<i>E</i></span><strong class="mono" data-result="de"></strong></div>
          <div><span>Długość fali <i>λ</i></span><strong class="mono" data-result="lambda"></strong></div>
          <div><span>Seria widmowa</span><strong data-result="series"></strong></div>
        </div>
        <p class="sim-hint">Poziomy energetyczne wodoru spełniają <i>E</i><sub>n</sub> = −13,6 / <i>n</i>² eV. Przeskok w dół (<i>n</i><sub>i</sub> &gt; <i>n</i><sub>k</sub>) emituje foton, a przeskok w górę (<i>n</i><sub>i</sub> &lt; <i>n</i><sub>k</sub>) wymaga pochłonięcia fotonu o dokładnie takiej energii Δ<i>E</i> = |<i>E</i><sub>i</sub> − <i>E</i><sub>k</sub>|.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const niBtns = [...root.querySelectorAll("[data-ni]")];
    const nkBtns = [...root.querySelectorAll("[data-nk]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const outType = root.querySelector('[data-result="type"]');
    const outDe = root.querySelector('[data-result="de"]');
    const outLambda = root.querySelector('[data-result="lambda"]');
    const outSeries = root.querySelector('[data-result="series"]');

    const simState = {
      ni: 3,
      nk: 2,
      viewMode: "anim",
      playing: true,
      clock: 0,
      orbitAngle: 0
    };
    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function levelEnergy(n) {
      return -RYDBERG_EV / (n * n);
    }

    function seriesInfo(ni, nk) {
      const low = Math.min(ni, nk);
      if (low === 1) return "Lymana (UV)";
      if (low === 2) return "Balmera (widzialne)";
      if (low === 3) return "Paschena (IR)";
      if (low === 4) return "Bracketta (IR)";
      return "Pfunda (IR)";
    }

    function computePhysics() {
      const { ni, nk } = simState;
      const Ei = levelEnergy(ni);
      const Ek = levelEnergy(nk);
      const dE = Math.abs(Ei - Ek);
      const lambdaNm = HC_EV_NM / dE;
      const isEmission = ni > nk;
      return {
        ni,
        nk,
        Ei,
        Ek,
        dE,
        lambdaNm,
        isEmission,
        series: seriesInfo(ni, nk),
        visible: lambdaNm >= 380 && lambdaNm <= 750
      };
    }

    function syncOutputs(phys, th) {
      niBtns.forEach((b) => {
        const val = Number(b.dataset.ni);
        b.setAttribute("aria-pressed", String(val === phys.ni));
        b.disabled = val === phys.nk;
      });
      nkBtns.forEach((b) => {
        const val = Number(b.dataset.nk);
        b.setAttribute("aria-pressed", String(val === phys.nk));
        b.disabled = val === phys.ni;
      });

      const active =
        phys.ni === 3 && phys.nk === 2 ? "ha" :
        phys.ni === 4 && phys.nk === 2 ? "hb" :
        phys.ni === 5 && phys.nk === 2 ? "hg" :
        phys.ni === 2 && phys.nk === 1 ? "ly" :
        phys.ni === 2 && phys.nk === 3 ? "abs" : "";
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === active)));

      outType.textContent = phys.isEmission ? "emisja fotonu" : "absorpcja fotonu";
      outType.style.color = phys.isEmission ? wavelengthToRgb(phys.lambdaNm, th.isDark) : th.blueCol;
      outDe.textContent = `${fmtPl(phys.dE, 2)} eV`;
      outLambda.textContent = `${fmtPl(phys.lambdaNm, 0)} nm`;
      outSeries.textContent = phys.series;
    }

    function drawWavyPhoton(ctx, x1, y1, x2, y2, amp, waves, col, headAtEnd = true) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 6) return;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      const steps = 40;
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const env = Math.sin(u * Math.PI);
        const wOff = Math.sin(u * waves * Math.PI * 2) * amp * env;
        const px = x1 + dx * u + nx * wOff;
        const py = y1 + dy * u + ny * wOff;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Mały grot na końcu
      const tipX = headAtEnd ? x2 : x1;
      const tipY = headAtEnd ? y2 : y1;
      const dir = headAtEnd ? 1 : -1;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX - dir * ux * 8 - nx * 4, tipY - dir * uy * 8 - ny * 4);
      ctx.lineTo(tipX - dir * ux * 8 + nx * 4, tipY - dir * uy * 8 + ny * 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawBohrPanel(ctx, x, y, pw, ph, phys, photCol, th) {
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("ORBITY BOHRA (n = 1..6)", x + 6, y + 14);

      const cx = x + pw * 0.48;
      const cy = y + ph * 0.54;
      const maxR = Math.min(pw * 0.41, ph * 0.40);
      const orbitR = (n) => maxR * (0.19 + 0.81 * ((n - 1) / 5));

      // Rysuj orbity
      for (let n = 1; n <= 6; n++) {
        const r = orbitR(n);
        const isI = n === phys.ni;
        const isK = n === phys.nk;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        if (isI || isK) {
          ctx.strokeStyle = isK ? th.blueCol : th.goldCol;
          ctx.lineWidth = 2;
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = th.lineSep;
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 3]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        if (isI || isK || n === 1 || n === 6) {
          ctx.fillStyle = isK ? th.blueCol : isI ? th.goldCol : th.inkSubtle;
          ctx.font = isI || isK ? "700 10px Consolas, monospace" : "9.5px Consolas, monospace";
          ctx.textAlign = "center";
          ctx.fillText(String(n), cx, cy + r - 3);
        }
      }

      // Jądro
      const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 12);
      grad.addColorStop(0, th.heatCol);
      grad.addColorStop(1, "rgba(240,113,82,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = th.heatCol;
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 9px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+", cx, cy + 0.5);

      // Cykl animacji: 0..1 (ok. 3,4 s)
      const cycle = simState.viewMode === "anim" ? (simState.clock % 3.4) / 3.4 : 0.65;
      const rI = orbitR(phys.ni);
      const rK = orbitR(phys.nk);

      let eRadius = rI;
      let photonProgress = -1;
      let showStaticJump = simState.viewMode === "static";

      if (simState.viewMode === "anim") {
        if (phys.isEmission) {
          if (cycle < 0.30) {
            eRadius = rI;
          } else if (cycle < 0.48) {
            const u = (cycle - 0.30) / 0.18;
            eRadius = rI + (rK - rI) * (u * u * (3 - 2 * u));
          } else {
            eRadius = rK;
            photonProgress = (cycle - 0.48) / 0.52;
          }
        } else {
          if (cycle < 0.46) {
            eRadius = rI;
            photonProgress = cycle / 0.46; // 0 = z zewnątrz -> 1 = przy elektronie
          } else if (cycle < 0.64) {
            const u = (cycle - 0.46) / 0.18;
            eRadius = rI + (rK - rI) * (u * u * (3 - 2 * u));
          } else {
            eRadius = rK;
          }
        }
      } else {
        eRadius = rK;
      }

      const jumpAngle = -Math.PI * 0.28;
      const eAngle = simState.viewMode === "static" ? jumpAngle : simState.orbitAngle;
      const ex = cx + Math.cos(eAngle) * eRadius;
      const ey = cy + Math.sin(eAngle) * eRadius;

      // Statyczny łuk przeskoku + foton
      if (showStaticJump) {
        const sx = cx + Math.cos(jumpAngle) * rI;
        const sy = cy + Math.sin(jumpAngle) * rI;
        const tx = cx + Math.cos(jumpAngle) * rK;
        const ty = cy + Math.sin(jumpAngle) * rK;
        drawArrow(ctx, sx, sy, tx, ty, th.inkMain, 2);

        const pDirX = Math.cos(jumpAngle - 0.25);
        const pDirY = Math.sin(jumpAngle - 0.25);
        const anchorR = phys.isEmission ? rK + 6 : rI + 6;
        const innerX = cx + pDirX * anchorR;
        const innerY = cy + pDirY * anchorR;
        const outerX = cx + pDirX * (maxR + 18);
        const outerY = cy + pDirY * (maxR + 18);
        if (phys.isEmission) {
          drawWavyPhoton(ctx, innerX, innerY, outerX, outerY, 5, 4, photCol, true);
        } else {
          drawWavyPhoton(ctx, outerX, outerY, innerX, innerY, 5, 4, photCol, true);
        }
        drawHaloText(
          ctx,
          `γ (${fmtPl(phys.lambdaNm, 0)} nm)`,
          outerX - 4,
          outerY - 12,
          photCol,
          th.surfaceBg,
          "700 10.5px Consolas, monospace",
          "center",
          "bottom"
        );
      } else if (photonProgress >= 0 && photonProgress <= 1) {
        // Animowany pakiet fotonu
        const dirAngle = -Math.PI * 0.22;
        const pdx = Math.cos(dirAngle);
        const pdy = Math.sin(dirAngle);
        const distStart = phys.isEmission ? rK + 4 : maxR + 30;
        const distEnd = phys.isEmission ? maxR + 34 : rI + 4;
        const headDist = distStart + (distEnd - distStart) * photonProgress;
        const tailDist = headDist + (phys.isEmission ? -44 : 44);
        const x1 = cx + pdx * tailDist;
        const y1 = cy + pdy * tailDist;
        const x2 = cx + pdx * headDist;
        const y2 = cy + pdy * headDist;
        drawWavyPhoton(ctx, x1, y1, x2, y2, 5.2, 4, photCol, true);
      }

      // Elektron
      ctx.beginPath();
      ctx.arc(ex, ey, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = th.isDark ? "rgba(88,166,255,0.28)" : "rgba(27,77,110,0.22)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex, ey, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = th.blueCol;
      ctx.fill();
      ctx.strokeStyle = th.surfaceBg;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.restore();
    }

    function drawLevelsAndSpectrum(ctx, x, y, pw, ph, phys, photCol, th) {
      const specH = 66;
      const diagH = ph - specH - 12;

      // 1. Diagram poziomów energetycznych (góra)
      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("POZIOMY ENERGETYCZNE (eV)", x + 4, y + 14);

      const lineX1 = x + 36;
      const lineX2 = x + pw - 68;
      // Wizualnie rozłożone poziomy (kompresja potęgowa, by n=1..6 były czytelne)
      const levelFrac = [0, 0.94, 0.56, 0.36, 0.24, 0.16, 0.10];
      const topY = y + 32;
      const botY = y + diagH - 10;
      const yOf = (n) => topY + levelFrac[n] * (botY - topY);

      // Granica jonizacji 0 eV
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = th.inkSubtle;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lineX1, topY);
      ctx.lineTo(lineX2, topY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "9.5px Consolas, monospace";
      ctx.fillStyle = th.inkSubtle;
      ctx.textAlign = "right";
      ctx.fillText("n=∞", lineX1 - 6, topY + 3);
      ctx.textAlign = "left";
      ctx.fillText("0,00 eV", lineX2 + 6, topY + 3);

      for (let n = 1; n <= 6; n++) {
        const ly = yOf(n);
        const isI = n === phys.ni;
        const isK = n === phys.nk;
        ctx.strokeStyle = isK ? th.blueCol : isI ? th.goldCol : th.lineSep;
        ctx.lineWidth = isI || isK ? 2.6 : 1.4;
        ctx.beginPath();
        ctx.moveTo(lineX1, ly);
        ctx.lineTo(lineX2, ly);
        ctx.stroke();

        ctx.font = isI || isK ? "700 10.5px Consolas, monospace" : "10px Consolas, monospace";
        ctx.fillStyle = isK ? th.blueCol : isI ? th.goldCol : th.inkSubtle;
        ctx.textAlign = "right";
        ctx.fillText(`n=${n}`, lineX1 - 6, ly + 3);
        ctx.textAlign = "left";
        ctx.fillText(`${fmtPl(levelEnergy(n), 2)}`, lineX2 + 6, ly + 3);
      }

      // Strzałka przejścia energetycznego
      const ax = lineX1 + (lineX2 - lineX1) * 0.5;
      const y1 = yOf(phys.ni);
      const y2 = yOf(phys.nk);
      drawArrow(ctx, ax, y1, ax, y2, photCol, 3);
      drawHaloText(
        ctx,
        `ΔE = ${fmtPl(phys.dE, 2)} eV`,
        ax + 12,
        (y1 + y2) * 0.5,
        photCol,
        th.surfaceBg,
        "700 11px Consolas, monospace",
        "left",
        "middle"
      );
      ctx.restore();

      // 2. Pasek widma liniowego (dół — ciemne tło jak w spektroskopie)
      const sy = y + diagH + 6;
      const sx = x + 4;
      const sw = pw - 8;
      const barY = sy + 18;
      const barH = 26;

      ctx.save();
      ctx.fillStyle = th.inkMuted;
      ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(
        phys.visible
          ? "WIDMO LINIOWE (BALMER: 380–750 nm)"
          : `WIDMO: ${phys.series.toUpperCase()} (${fmtPl(phys.lambdaNm, 0)} nm)`,
        sx,
        sy + 11
      );

      ctx.fillStyle = "#0B0F14";
      ctx.fillRect(sx, barY, sw, barH);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 0.5, barY + 0.5, sw - 1, barH - 1);

      const lamMin = 380;
      const lamMax = 750;
      const xLam = (nm) => sx + ((nm - lamMin) / (lamMax - lamMin)) * sw;

      // Linie referencyjne serii Balmera (Hδ, Hγ, Hβ, Hα)
      const balmerRefs = [
        { ni: 6, nm: 410, lbl: "Hδ" },
        { ni: 5, nm: 434, lbl: "Hγ" },
        { ni: 4, nm: 486, lbl: "Hβ" },
        { ni: 3, nm: 656, lbl: "Hα" }
      ];
      balmerRefs.forEach((ref) => {
        const lx = xLam(ref.nm);
        const isCurrent = Math.min(phys.ni, phys.nk) === 2 && Math.max(phys.ni, phys.nk) === ref.ni;
        const c = wavelengthToRgb(ref.nm, true);
        ctx.save();
        ctx.strokeStyle = c;
        ctx.globalAlpha = isCurrent ? 1 : 0.35;
        ctx.lineWidth = isCurrent ? 4 : 1.5;
        ctx.beginPath();
        ctx.moveTo(lx, barY + 1);
        ctx.lineTo(lx, barY + barH - 1);
        ctx.stroke();
        if (isCurrent) {
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(lx, barY + 1);
          ctx.lineTo(lx, barY + barH - 1);
          ctx.stroke();
        }
        ctx.restore();

        ctx.font = isCurrent ? "700 9.5px Consolas, monospace" : "9px Consolas, monospace";
        ctx.fillStyle = isCurrent ? th.inkMain : th.inkSubtle;
        ctx.textAlign = "center";
        ctx.fillText(ref.lbl, lx, barY + barH + 12);
      });

      // Znacznik UV / IR poza zakresem widzialnym
      if (!phys.visible) {
        const isUV = phys.lambdaNm < lamMin;
        ctx.fillStyle = photCol;
        ctx.font = "700 10.5px Consolas, monospace";
        ctx.textAlign = isUV ? "left" : "right";
        ctx.fillText(
          isUV ? `◄ UV (${fmtPl(phys.lambdaNm, 0)} nm)` : `IR (${fmtPl(phys.lambdaNm, 0)} nm) ►`,
          isUV ? sx + 8 : sx + sw - 8,
          barY + barH / 2 + 3.5
        );
      }

      // Oś długości fali
      ctx.font = "9px Consolas, monospace";
      ctx.fillStyle = th.inkSubtle;
      ctx.textAlign = "left";
      ctx.fillText("380", sx, barY + barH + 12);
      ctx.textAlign = "right";
      ctx.fillText("750 nm", sx + sw, barY + barH + 12);
      ctx.restore();
    }

    function draw() {
      if (stopped) return;
      const th = courseTheme();
      const phys = computePhysics();
      syncOutputs(phys, th);
      const photCol = wavelengthToRgb(phys.lambdaNm, th.isDark);
      const widthCss = canvas.getBoundingClientRect().width;
      const stacked = widthCss < 620;
      const fitted = fitCanvas(canvas, stacked ? 540 : 320);
      if (!fitted) return;
      const { ctx, w, h } = fitted;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = th.lineSep;
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

      if (stacked) {
        drawBohrPanel(ctx, 10, 10, w - 20, 260, phys, photCol, th);
        drawLevelsAndSpectrum(ctx, 12, 276, w - 24, h - 284, phys, photCol, th);
      } else {
        const leftW = Math.round(w * 0.45);
        drawBohrPanel(ctx, 10, 10, leftW - 14, h - 20, phys, photCol, th);
        ctx.strokeStyle = th.lineSep;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(leftW, 14);
        ctx.lineTo(leftW, h - 14);
        ctx.stroke();
        drawLevelsAndSpectrum(ctx, leftW + 10, 10, w - leftW - 20, h - 20, phys, photCol, th);
      }
    }

    function tick(ts) {
      if (stopped) return;
      if (lastTs == null) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (simState.viewMode === "anim" && simState.playing) {
        simState.clock += dt;
        const speedFactor = 1.9 / Math.max(simState.ni, simState.nk);
        simState.orbitAngle = (simState.orbitAngle + dt * speedFactor * 1.6) % (Math.PI * 2);
        draw();
      }
      rafId = requestAnimationFrame(tick);
    }

    function setLevels(ni, nk) {
      if (ni === nk) return;
      simState.ni = ni;
      simState.nk = nk;
      simState.clock = 0;
      draw();
    }

    niBtns.forEach((btn) => btn.addEventListener("click", () => setLevels(Number(btn.dataset.ni), simState.nk)));
    nkBtns.forEach((btn) => btn.addEventListener("click", () => setLevels(simState.ni, Number(btn.dataset.nk))));
    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.dataset.preset;
        if (p === "ha") setLevels(3, 2);
        else if (p === "hb") setLevels(4, 2);
        else if (p === "hg") setLevels(5, 2);
        else if (p === "ly") setLevels(2, 1);
        else if (p === "abs") setLevels(2, 3);
      });
    });

    bindModeControls(
      root,
      simState,
      () => draw(),
      () => {
        simState.viewMode = "anim";
        simState.playing = true;
        simState.orbitAngle = 0;
        setLevels(3, 2);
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

  window.FizCourseSims2 = {
    mountInclinedPlaneSim,
    mountRefractionSim,
    mountBohrSpectrumSim
  };
})();
