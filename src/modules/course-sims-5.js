/* =====================================================================
   fizLOGOS — Moduł symulacji kursowych (Partia 5: W01, B2, G3, D1, E2, P3, P5, FJ05)
   Ostatnia partia — osiąga 42 / 42 tematów z interaktywną symulacją Canvas.
   100% offline, estetyka Ciechanowski / Quanta, motywy:
   monografia / laboratorium / antracyt, klawiatura, dotyk, Animacja | Statyczna.
   ===================================================================== */
(function () {
  "use strict";

  const C_LIGHT_KMS = 300000;          // km/s (zgodnie z kalibracją G3)
  const EPS_0 = 8.854187817e-12;       // F/m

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

  function fmtIntSpace(val) {
    const n = Math.round(val);
    const sign = n < 0 ? "−" : "";
    const s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return sign + s;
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

  /* ===================================================================
     1. W01 — Wykresy ruchu x(t), v(t) oraz droga vs przemieszczenie
     =================================================================== */
  function mountMotionGraphsSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja W01 · Kinematyka prostoliniowa</p>
            <h3 class="sim-title">Wykresy ruchu <i>x</i>(<i>t</i>), <i>v</i>(<i>t</i>) oraz droga <i>s</i> vs przemieszczenie Δ<i>x</i></h3>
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
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Tor ruchu wózka oraz zsynchronizowane wykresy położenia x(t) i prędkości v(t) z cieniowanymi polami przemieszczeń etapowych"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Etap 1 (0–4 s): <i>v</i><sub>1</sub> <b class="mono" data-value="v1" aria-hidden="true"></b></span>
            <input type="range" min="-5" max="5" step="0.5" value="3" data-param="v1">
          </label>
          <label class="sim-range-wrap">
            <span>Etap 2 (4–8 s): <i>v</i><sub>2</sub> <b class="mono" data-value="v2" aria-hidden="true"></b></span>
            <input type="range" min="-5" max="5" step="0.5" value="-2" data-param="v2">
          </label>
          <label class="sim-range-wrap">
            <span>Start: <i>x</i><sub>0</sub> <b class="mono" data-value="x0" aria-hidden="true"></b></span>
            <input type="range" min="-4" max="6" step="0.5" value="2" data-param="x0">
          </label>
          <label class="sim-range-wrap">
            <span>Czas <i>t</i> <b class="mono" data-value="t" aria-hidden="true"></b></span>
            <input type="range" min="0" max="8" step="0.05" value="5.5" data-param="t">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Presety ruchu">
          <button type="button" class="sim-preset" data-preset="turn" aria-pressed="true">Zmiana zwrotu (+3 / −2 m/s)</button>
          <button type="button" class="sim-preset" data-preset="same" aria-pressed="false">Ruch w jedną stronę (+3 / +2 m/s)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Przemieszczenie Δ<i>x</i></span><strong class="mono" data-result="dx"></strong></div>
          <div><span>Droga całkowita <i>s</i></span><strong class="mono" data-result="s"></strong></div>
          <div><span>Prędkość śr. <i>v</i><sub>śr</sub></span><strong class="mono" data-result="vavg"></strong></div>
          <div><span>Szybkość śr. <i>s</i>/<i>t</i></span><strong class="mono" data-result="spdavg"></strong></div>
          <div><span>Położenie <i>x</i>(<i>t</i>)</span><strong class="mono" data-result="xt"></strong></div>
        </div>
        <p class="sim-hint">Pole pod wykresem <i>v</i>(<i>t</i>) z uwzględnieniem znaku daje przemieszczenie Δ<i>x</i> = Δ<i>x</i><sub>1</sub> + Δ<i>x</i><sub>2</sub>; suma wartości bezwzględnych pól daje drogę <i>s</i>. Użyj strzałek lewo/prawo, aby przesuwać czas <i>t</i>.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const v1In = root.querySelector('[data-param="v1"]');
    const v2In = root.querySelector('[data-param="v2"]');
    const x0In = root.querySelector('[data-param="x0"]');
    const tIn = root.querySelector('[data-param="t"]');
    const v1Val = root.querySelector('[data-value="v1"]');
    const v2Val = root.querySelector('[data-value="v2"]');
    const x0Val = root.querySelector('[data-value="x0"]');
    const tVal = root.querySelector('[data-value="t"]');
    const outDx = root.querySelector('[data-result="dx"]');
    const outS = root.querySelector('[data-result="s"]');
    const outVavg = root.querySelector('[data-result="vavg"]');
    const outSpd = root.querySelector('[data-result="spdavg"]');
    const outXt = root.querySelector('[data-result="xt"]');
    const presetBtns = [...root.querySelectorAll("[data-preset]")];

    const state = {
      viewMode: "anim",
      playing: true,
      v1: 3.0,
      v2: -2.0,
      x0: 2.0,
      t: 5.5,
      preset: "turn"
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function posAt(t) {
      if (t <= 4) return state.x0 + state.v1 * t;
      return state.x0 + state.v1 * 4 + state.v2 * (t - 4);
    }

    function velAt(t) {
      return t <= 4 ? state.v1 : state.v2;
    }

    function computePhysics() {
      const dx1 = state.v1 * 4;
      const dx2 = state.v2 * 4;
      const dx = dx1 + dx2;
      const s = Math.abs(dx1) + Math.abs(dx2);
      const vavg = dx / 8;
      const spdavg = s / 8;
      const xt = posAt(state.t);
      const vt = velAt(state.t);
      return { dx1, dx2, dx, s, vavg, spdavg, xt, vt, x4: state.x0 + dx1, x8: state.x0 + dx };
    }

    function syncUI(ph) {
      v1In.value = String(state.v1);
      v2In.value = String(state.v2);
      x0In.value = String(state.x0);
      tIn.value = String(state.t.toFixed(2));
      v1Val.textContent = `${fmtSigned(state.v1, 1)} m/s`;
      v2Val.textContent = `${fmtSigned(state.v2, 1)} m/s`;
      x0Val.textContent = `${fmtMinus(state.x0, 1)} m`;
      tVal.textContent = `${fmtHalfUp(state.t, 2)} s`;

      outDx.textContent = `${fmtSigned(ph.dx, 1)} m`;
      outS.textContent = `${fmtHalfUp(ph.s, 1)} m`;
      outVavg.textContent = `${fmtSigned(ph.vavg, 2)} m/s`;
      outSpd.textContent = `${fmtHalfUp(ph.spdavg, 2)} m/s`;
      outXt.textContent = `${fmtMinus(ph.xt, 2)} m`;

      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === state.preset)));
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 620) < 540;
      const cssH = compact ? 540 : 350;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      // Zakres x dla toru i wykresu x(t)
      const xPts = [state.x0, ph.x4, ph.x8, 0];
      const xMinRaw = Math.min(...xPts);
      const xMaxRaw = Math.max(...xPts);
      const xMin = Math.floor((xMinRaw - 2) / 5) * 5;
      const xMax = Math.ceil((xMaxRaw + 2) / 5) * 5;
      const xSpan = Math.max(10, xMax - xMin);

      // ── 1. Górny tor z wózkiem ──
      const trackBox = { x: 16, y: 12, w: w - 32, h: compact ? 102 : 98 };
      const tPadL = 32, tPadR = 32;
      const tx0 = trackBox.x + tPadL;
      const tw = Math.max(120, trackBox.w - tPadL - tPadR);
      const trackY = trackBox.y + 62;
      const TX = (xv) => tx0 + ((xv - xMin) / xSpan) * tw;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, trackBox.x, trackBox.y, trackBox.w, trackBox.h, 6);
      ctx.fill();

      // Linia osi x
      ctx.strokeStyle = th.inkMain;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx0 - 8, trackY);
      ctx.lineTo(tx0 + tw + 12, trackY);
      ctx.stroke();
      drawArrow(ctx, tx0 + tw + 4, trackY, tx0 + tw + 16, trackY, th.inkMain, 2);
      ctx.fillStyle = th.inkMain;
      ctx.font = "italic 11.5px Georgia,serif";
      ctx.textAlign = "right";
      ctx.fillText("x [m]", tx0 + tw + 16, trackY - 11);

      // Podziałka osi x
      const xStep = xSpan <= 20 ? 2 : 5;
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let xv = xMin; xv <= xMax; xv += xStep) {
        const px = TX(xv);
        ctx.strokeStyle = xv === 0 ? th.inkMain : th.inkSubtle;
        ctx.lineWidth = xv === 0 ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(px, trackY - 5);
        ctx.lineTo(px, trackY + 5);
        ctx.stroke();
        ctx.fillStyle = xv === 0 ? th.inkMain : th.inkMuted;
        ctx.fillText(xv < 0 ? `−${Math.abs(xv)}` : String(xv), px, trackY + 8);
      }

      // Wektor przemieszczenia Δx od x0 do x8
      const px0 = TX(state.x0);
      const px4 = TX(ph.x4);
      const px8 = TX(ph.x8);
      const pxt = TX(ph.xt);

      // Ślad etapu 1 i etapu 2
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = state.v1 >= 0 ? th.blueSoft : th.heatSoft;
      ctx.beginPath(); ctx.moveTo(px0, trackY - 2); ctx.lineTo(px4, trackY - 2); ctx.stroke();
      ctx.strokeStyle = state.v2 >= 0 ? th.greenSoft : th.heatSoft;
      ctx.beginPath(); ctx.moveTo(px4, trackY + 2); ctx.lineTo(px8, trackY + 2); ctx.stroke();

      // Znacznik startu x0
      ctx.fillStyle = th.inkMuted;
      ctx.beginPath(); ctx.arc(px0, trackY, 3.5, 0, Math.PI * 2); ctx.fill();
      drawHaloText(ctx, `x₀`, px0, trackY - 22, th.inkMuted, th.plateBg, "italic 10.5px Georgia,serif", "center");

      // Znacznik zmiany etapu (t = 4 s)
      ctx.strokeStyle = th.goldCol;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([2, 2]);
      ctx.beginPath(); ctx.moveTo(px4, trackY - 24); ctx.lineTo(px4, trackY); ctx.stroke();
      ctx.setLineDash([]);

      // Wózek
      const cartW = 24, cartH = 14;
      ctx.fillStyle = th.blueCol;
      drawRoundedRect(ctx, pxt - cartW / 2, trackY - cartH - 4, cartW, cartH, 3);
      ctx.fill();
      ctx.fillStyle = th.inkMain;
      ctx.beginPath();
      ctx.arc(pxt - 7, trackY - 3, 3.2, 0, Math.PI * 2);
      ctx.arc(pxt + 7, trackY - 3, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Wektor prędkości wózka
      if (Math.abs(ph.vt) > 0.05) {
        const vLen = Math.max(16, Math.min(48, Math.abs(ph.vt) * 9));
        const dir = ph.vt > 0 ? 1 : -1;
        drawArrow(ctx, pxt, trackY - cartH - 12, pxt + dir * vLen, trackY - cartH - 12, th.heatCol, 2.2);
        drawHaloText(
          ctx,
          `v = ${fmtSigned(ph.vt, 1)} m/s`,
          pxt + dir * (vLen * 0.5),
          trackY - cartH - 20,
          th.heatCol,
          th.plateBg,
          "bold 10px monospace",
          "center"
        );
      }
      ctx.fillStyle = th.inkMuted;
      ctx.font = "600 10.5px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(compact ? `t = ${fmtHalfUp(state.t, 2)} s (${state.t <= 4 ? "Etap 1" : "Etap 2"})` : `Tor ruchu · t = ${fmtHalfUp(state.t, 2)} s (${state.t <= 4 ? "Etap 1" : "Etap 2"})`, trackBox.x + 10, trackBox.y + 15);
      ctx.restore();

      // ── Układ dwóch wykresów poniżej toru ──
      const topY = trackBox.y + trackBox.h + 14;
      const gGap = 16;
      const box1 = compact
        ? { x: 16, y: topY, w: w - 32, h: Math.floor((h - topY - 12 - gGap) / 2) }
        : { x: 16, y: topY, w: Math.floor((w - 32 - gGap) / 2), h: h - topY - 12 };
      const box2 = compact
        ? { x: 16, y: box1.y + box1.h + gGap, w: w - 32, h: box1.h }
        : { x: box1.x + box1.w + gGap, y: topY, w: w - 32 - box1.w - gGap, h: box1.h };

      // ── 2. Lewy wykres x(t) ──
      const pL = 46, pR = 18, pT = 24, pB = 50;
      const g1x = box1.x + pL, g1y = box1.y + pT;
      const g1w = Math.max(100, box1.w - pL - pR);
      const g1h = Math.max(85, box1.h - pT - pB);
      const Xt1 = (tt) => g1x + (tt / 8) * g1w;
      const Yx1 = (xv) => g1y + g1h - ((xv - xMin) / xSpan) * g1h;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, g1x, g1y, g1w, g1h, 4);
      ctx.fill();

      ctx.strokeStyle = th.gridCol; ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const px = Xt1(i * 2);
        ctx.beginPath(); ctx.moveTo(px, g1y); ctx.lineTo(px, g1y + g1h); ctx.stroke();
      }
      for (let xv = xMin; xv <= xMax; xv += xStep) {
        const py = Yx1(xv);
        ctx.beginPath(); ctx.moveTo(g1x, py); ctx.lineTo(g1x + g1w, py); ctx.stroke();
      }

      // Linia x = 0
      if (xMin < 0 && xMax > 0) {
        ctx.strokeStyle = th.lineSep; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(g1x, Yx1(0)); ctx.lineTo(g1x + g1w, Yx1(0)); ctx.stroke();
      }

      // Przerywana sieczna prędkości średniej
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = th.goldCol; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(Xt1(0), Yx1(state.x0)); ctx.lineTo(Xt1(8), Yx1(ph.x8)); ctx.stroke();
      ctx.setLineDash([]);

      // Łamana x(t)
      ctx.strokeStyle = th.blueCol; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(Xt1(0), Yx1(state.x0));
      ctx.lineTo(Xt1(4), Yx1(ph.x4));
      ctx.lineTo(Xt1(8), Yx1(ph.x8));
      ctx.stroke();

      // Punkt bieżący
      const mx1 = Xt1(state.t), my1 = Yx1(ph.xt);
      ctx.setLineDash([3, 3]); ctx.strokeStyle = th.heatCol; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(mx1, my1); ctx.lineTo(mx1, g1y + g1h); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(mx1, my1, 5, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = th.heatCol; ctx.stroke();

      // Ramka osi
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(g1x, g1y); ctx.lineTo(g1x, g1y + g1h); ctx.lineTo(g1x + g1w, g1y + g1h); ctx.stroke();

      // Etykiety
      ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      const yStepTick = xSpan <= 15 ? 5 : (xSpan <= 30 ? 5 : 10);
      for (let xv = xMin; xv <= xMax; xv += yStepTick) {
        ctx.fillText(xv < 0 ? `−${Math.abs(xv)}` : String(xv), g1x - 6, Yx1(xv));
      }
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [0, 2, 4, 6, 8].forEach((tt) => ctx.fillText(String(tt), Xt1(tt), g1y + g1h + 6));
      drawHaloText(ctx, "x [m]", g1x + 4, g1y - 10, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "left");
      drawHaloText(ctx, "t [s]", g1x + g1w / 2, g1y + g1h + 24, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "center", "top");
      drawHaloText(ctx, `v_śr = ${fmtSigned(ph.vavg, 2)} m/s`, g1x + g1w, g1y - 10, th.goldCol, th.surfaceBg, "600 10px monospace", "right");
      ctx.restore();

      // ── 3. Prawy wykres v(t) z cieniowanymi polami Δx₁ i Δx₂ ──
      const g2x = box2.x + pL, g2y = box2.y + pT;
      const g2w = Math.max(100, box2.w - pL - pR);
      const g2h = Math.max(85, box2.h - pT - pB);
      const vMaxAbs = 6;
      const Xt2 = (tt) => g2x + (tt / 8) * g2w;
      const Yv2 = (vv) => g2y + g2h - ((vv + vMaxAbs) / (2 * vMaxAbs)) * g2h;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, g2x, g2y, g2w, g2h, 4);
      ctx.fill();

      ctx.strokeStyle = th.gridCol; ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const px = Xt2(i * 2);
        ctx.beginPath(); ctx.moveTo(px, g2y); ctx.lineTo(px, g2y + g2h); ctx.stroke();
      }
      [-5, -2.5, 0, 2.5, 5].forEach((vv) => {
        const py = Yv2(vv);
        ctx.beginPath(); ctx.moveTo(g2x, py); ctx.lineTo(g2x + g2w, py); ctx.stroke();
      });

      // Pola Δx₁ i Δx₂
      const y0Line = Yv2(0);
      ctx.fillStyle = state.v1 >= 0 ? th.blueSoft : th.heatSoft;
      ctx.fillRect(Xt2(0), Math.min(y0Line, Yv2(state.v1)), Xt2(4) - Xt2(0), Math.abs(Yv2(state.v1) - y0Line));
      ctx.fillStyle = state.v2 >= 0 ? th.greenSoft : th.heatSoft;
      ctx.fillRect(Xt2(4), Math.min(y0Line, Yv2(state.v2)), Xt2(8) - Xt2(4), Math.abs(Yv2(state.v2) - y0Line));

      // Etykiety pól
      if (Math.abs(state.v1) >= 0.5) {
        drawHaloText(
          ctx,
          `Δx₁=${fmtSigned(ph.dx1, 0)}`,
          (Xt2(0) + Xt2(4)) / 2,
          (y0Line + Yv2(state.v1)) / 2,
          state.v1 >= 0 ? th.blueCol : th.heatCol,
          th.plateBg,
          "bold 10px monospace",
          "center",
          "middle"
        );
      }
      if (Math.abs(state.v2) >= 0.5) {
        drawHaloText(
          ctx,
          `Δx₂=${fmtSigned(ph.dx2, 0)}`,
          (Xt2(4) + Xt2(8)) / 2,
          (y0Line + Yv2(state.v2)) / 2,
          state.v2 >= 0 ? th.greenCol : th.heatCol,
          th.plateBg,
          "bold 10px monospace",
          "center",
          "middle"
        );
      }

      // Oś v = 0
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(g2x, y0Line); ctx.lineTo(g2x + g2w, y0Line); ctx.stroke();

      // Krzywa v(t)
      ctx.strokeStyle = th.blueCol; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(Xt2(0), Yv2(state.v1)); ctx.lineTo(Xt2(4), Yv2(state.v1)); ctx.stroke();
      ctx.strokeStyle = th.lineSep; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(Xt2(4), Yv2(state.v1)); ctx.lineTo(Xt2(4), Yv2(state.v2)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = state.v2 >= 0 ? th.greenCol : th.heatCol; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(Xt2(4), Yv2(state.v2)); ctx.lineTo(Xt2(8), Yv2(state.v2)); ctx.stroke();

      // Kursor czasu
      const mx2 = Xt2(state.t);
      ctx.setLineDash([3, 3]); ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(mx2, g2y); ctx.lineTo(mx2, g2y + g2h); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(mx2, Yv2(ph.vt), 5, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = th.heatCol; ctx.stroke();

      // Ramka osi
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(g2x, g2y); ctx.lineTo(g2x, g2y + g2h); ctx.lineTo(g2x + g2w, g2y + g2h); ctx.stroke();

      // Etykiety
      ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      [-5, 0, 5].forEach((vv) => ctx.fillText(vv < 0 ? `−${Math.abs(vv)}` : String(vv), g2x - 6, Yv2(vv)));
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [0, 2, 4, 6, 8].forEach((tt) => ctx.fillText(String(tt), Xt2(tt), g2y + g2h + 6));
      drawHaloText(ctx, "v [m/s]", g2x + 4, g2y - 10, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "left");
      drawHaloText(ctx, "t [s]", g2x + g2w / 2, g2y + g2h + 24, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "center", "top");
      drawHaloText(ctx, `s = ${fmtHalfUp(ph.s, 1)} m`, g2x + g2w, g2y - 10, th.inkMain, th.surfaceBg, "600 10px monospace", "right");
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.viewMode === "anim" && state.playing) {
        state.t += dt * 1.1;
        if (state.t > 8) state.t = 0;
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    v1In.addEventListener("input", () => { state.v1 = Number(v1In.value); state.preset = ""; draw(); });
    v2In.addEventListener("input", () => { state.v2 = Number(v2In.value); state.preset = ""; draw(); });
    x0In.addEventListener("input", () => { state.x0 = Number(x0In.value); state.preset = ""; draw(); });
    tIn.addEventListener("input", () => { state.t = Number(tIn.value); draw(); });

    const PRESETS = {
      turn: { v1: 3.0, v2: -2.0, x0: 2.0 },
      same: { v1: 3.0, v2: 2.0, x0: 2.0 }
    };
    presetBtns.forEach((b) => {
      b.addEventListener("click", () => {
        const pr = PRESETS[b.dataset.preset];
        if (!pr) return;
        state.v1 = pr.v1; state.v2 = pr.v2; state.x0 = pr.x0;
        state.preset = b.dataset.preset;
        draw();
      });
    });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        state.t = Math.max(0, Math.min(8, state.t + (e.key === "ArrowRight" ? 0.25 : -0.25)));
        draw();
      }
    });

    bindModeControls(root, state, () => draw(), () => {
      state.viewMode = "anim"; state.playing = true;
      state.v1 = 3.0; state.v2 = -2.0; state.x0 = 2.0; state.t = 5.5; state.preset = "turn";
    });

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);

    return {
      stop: () => { stopped = true; cancelAnimationFrame(rafId); observer.disconnect(); },
      redraw: draw
    };
  }

  /* ===================================================================
     2. B2 — Obroty bryły sztywnej (I, M, ε, ω, E_k,obr)
     =================================================================== */
  function mountRotationalKinematicsSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja B2 · Dynamika ruchu obrotowego</p>
            <h3 class="sim-title">Obroty bryły sztywnej: moment bezwładności <i>I</i>, moment siły <i>M</i> i <i>ω</i>(<i>t</i>)</h3>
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
        <div class="sim-presets" role="group" aria-label="Wybór bryły" style="margin-bottom:8px;">
          <button type="button" class="sim-preset" data-shape="cylinder" aria-pressed="true">Walec pełny (I = ½mR²)</button>
          <button type="button" class="sim-preset" data-shape="hoop" aria-pressed="false">Obręcz (I = mR²)</button>
          <button type="button" class="sim-preset" data-shape="sphere" aria-pressed="false">Kula pełna (I = ⅖mR²)</button>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Obracająca się bryła sztywna ze znacznikiem kąta, wektorami siły stycznej F i prędkości v = ωR oraz wykresem prędkości kątowej ω(t)"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Masa <i>m</i> <b class="mono" data-value="m" aria-hidden="true"></b></span>
            <input type="range" min="0.5" max="5.0" step="0.1" value="2.0" data-param="m">
          </label>
          <label class="sim-range-wrap">
            <span>Promień <i>R</i> <b class="mono" data-value="R" aria-hidden="true"></b></span>
            <input type="range" min="0.10" max="0.50" step="0.05" value="0.50" data-param="R">
          </label>
          <label class="sim-range-wrap">
            <span>Siła styczna <i>F</i> <b class="mono" data-value="F" aria-hidden="true"></b></span>
            <input type="range" min="0" max="20" step="0.5" value="4.0" data-param="F">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Presety porównawcze">
          <button type="button" class="sim-preset" data-preset="cylinder">Walec (2 kg · 0,5 m · 4 N)</button>
          <button type="button" class="sim-preset" data-preset="hoop">Obręcz (2 kg · 0,5 m · 4 N)</button>
          <button type="button" class="sim-preset" data-preset="sphere">Kula (2 kg · 0,5 m · 4 N)</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Moment bezwł. <i>I</i></span><strong class="mono" data-result="I"></strong></div>
          <div><span>Moment siły <i>M</i></span><strong class="mono" data-result="M"></strong></div>
          <div><span>Przysp. kątowe <i>ε</i></span><strong class="mono" data-result="eps"></strong></div>
          <div><span>Prędkość kątowa <i>ω</i></span><strong class="mono" data-result="omega"></strong></div>
          <div><span>Energia obr. <i>E</i><sub>k,obr</sub></span><strong class="mono" data-result="ek"></strong></div>
        </div>
        <p class="sim-hint">Im większa część masy jest dalej od osi (obręcz), tym większy moment bezwładności <i>I</i> i mniejsze przyspieszenie kątowe <i>ε</i> = <i>M</i>/<i>I</i> dla tej samej siły stycznej <i>F</i>.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const mIn = root.querySelector('[data-param="m"]');
    const rIn = root.querySelector('[data-param="R"]');
    const fIn = root.querySelector('[data-param="F"]');
    const mVal = root.querySelector('[data-value="m"]');
    const rVal = root.querySelector('[data-value="R"]');
    const fVal = root.querySelector('[data-value="F"]');
    const outI = root.querySelector('[data-result="I"]');
    const outM = root.querySelector('[data-result="M"]');
    const outEps = root.querySelector('[data-result="eps"]');
    const outOm = root.querySelector('[data-result="omega"]');
    const outEk = root.querySelector('[data-result="ek"]');
    const shapeBtns = [...root.querySelectorAll("[data-shape]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];

    const SHAPES = {
      cylinder: { c: 0.5, label: "Walec pełny", formula: "½mR²" },
      hoop: { c: 1.0, label: "Obręcz", formula: "mR²" },
      sphere: { c: 0.4, label: "Kula pełna", formula: "⅖mR²" }
    };

    const state = {
      viewMode: "anim",
      playing: true,
      shape: "cylinder",
      m: 2.0,
      R: 0.50,
      F: 4.0,
      t: 1.5,
      theta: 0.9
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const sh = SHAPES[state.shape];
      const I = sh.c * state.m * state.R * state.R;
      const M = state.F * state.R;
      const eps = I > 0 ? M / I : 0;
      const omega = eps * state.t;
      const vRim = omega * state.R;
      const ek = 0.5 * I * omega * omega;
      return { sh, I, M, eps, omega, vRim, ek };
    }

    function syncUI(ph) {
      mIn.value = String(state.m);
      rIn.value = String(state.R);
      fIn.value = String(state.F);
      mVal.textContent = `${fmtHalfUp(state.m, 1)} kg`;
      rVal.textContent = `${fmtHalfUp(state.R, 2)} m`;
      fVal.textContent = `${fmtHalfUp(state.F, 1)} N`;

      outI.textContent = `${fmtHalfUp(ph.I, 3)} kg·m²`;
      outM.textContent = `${fmtHalfUp(ph.M, 2)} N·m`;
      outEps.textContent = `${fmtHalfUp(ph.eps, 2)} rad/s²`;
      outOm.textContent = `${fmtHalfUp(ph.omega, 2)} rad/s`;
      outEk.textContent = `${fmtHalfUp(ph.ek, 2)} J`;

      shapeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.shape === state.shape)));
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === state.shape)));
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 620) < 540;
      const cssH = compact ? 470 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      const bodyBox = compact
        ? { x: 14, y: 12, w: w - 28, h: 225 }
        : { x: 14, y: 12, w: Math.round(w * 0.46), h: h - 24 };
      const plotBox = compact
        ? { x: 14, y: 248, w: w - 28, h: h - 260 }
        : { x: bodyBox.x + bodyBox.w + 14, y: 12, w: w - bodyBox.w - 42, h: h - 24 };

      // ── 1. Obracająca się bryła ──
      const cx = bodyBox.x + bodyBox.w / 2;
      const cy = bodyBox.y + bodyBox.h / 2 + 4;
      const maxR = Math.min(bodyBox.w, bodyBox.h) * 0.34;
      const rad = Math.max(26, maxR * (0.45 + 0.55 * (state.R / 0.5)));

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, bodyBox.x, bodyBox.y, bodyBox.w, bodyBox.h, 6);
      ctx.fill();

      ctx.fillStyle = th.inkMuted;
      ctx.font = "600 10.5px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`${ph.sh.label} · I = ${ph.sh.formula}`, bodyBox.x + 10, bodyBox.y + 17);
      ctx.textAlign = "right";
      ctx.font = "10px monospace";
      ctx.fillText(`t = ${fmtHalfUp(state.t, 2)} s`, bodyBox.x + bodyBox.w - 10, bodyBox.y + 17);

      // Ciało
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(state.theta);

      if (state.shape === "cylinder") {
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.fillStyle = th.blueSoft; ctx.fill();
        ctx.lineWidth = 2.6; ctx.strokeStyle = th.blueCol; ctx.stroke();
        // Linie pomocnicze pokazujące rozłożenie masy w objętości
        ctx.strokeStyle = th.blueCol; ctx.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); ctx.stroke();
        }
      } else if (state.shape === "hoop") {
        const inner = rad * 0.72;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.arc(0, 0, inner, 0, Math.PI * 2, true);
        ctx.fillStyle = th.heatSoft; ctx.fill("evenodd");
        ctx.lineWidth = 2.6; ctx.strokeStyle = th.heatCol;
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, inner, 0, Math.PI * 2); ctx.stroke();
        // Cienkie szprychy
        ctx.lineWidth = 1; ctx.strokeStyle = th.inkSubtle;
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner); ctx.stroke();
        }
      } else {
        const grad = ctx.createRadialGradient(-rad * 0.3, -rad * 0.3, rad * 0.1, 0, 0, rad);
        grad.addColorStop(0, th.isDark ? "rgba(76,195,138,0.42)" : "rgba(35,92,70,0.08)");
        grad.addColorStop(1, th.isDark ? "rgba(25,65,50,0.68)" : "rgba(35,92,70,0.34)");
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.fillStyle = grad; ctx.fill();
        ctx.lineWidth = 2.4; ctx.strokeStyle = th.greenCol; ctx.stroke();
        // Południk wskazujący obrót
        ctx.strokeStyle = th.greenCol; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(0, 0, rad * 0.42, rad, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, rad, rad * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Znacznik promienia i punktu P
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(rad, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(rad - 2, 0, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = th.goldCol; ctx.fill();
      ctx.lineWidth = 1.4; ctx.strokeStyle = th.inkMain; ctx.stroke();
      ctx.restore();

      // Oś obrotu
      ctx.beginPath(); ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = th.inkMain; ctx.stroke();

      // Wektor siły stycznej F u góry (zawsze stały punkt przyłożenia)
      if (state.F > 0) {
        const fLen = Math.max(22, Math.min(58, state.F * 3.8));
        drawArrow(ctx, cx, cy - rad, cx + fLen, cy - rad, th.heatCol, 2.8);
        drawHaloText(ctx, `F = ${fmtHalfUp(state.F, 1)} N`, cx + fLen * 0.5, cy - rad - 10, th.heatCol, th.plateBg, "bold 10px monospace", "center");
      }

      // Wektor prędkości stycznej v = ωR u dołu (w prawo przeciwnie lub zgodnie z obrotem)
      if (ph.vRim > 0.05) {
        const vLen = Math.max(16, Math.min(54, ph.vRim * 5.2));
        drawArrow(ctx, cx, cy + rad, cx - vLen, cy + rad, th.blueCol, 2.4);
        drawHaloText(ctx, `v = ${fmtHalfUp(ph.vRim, 2)} m/s`, cx - vLen * 0.5, cy + rad + 15, th.blueCol, th.plateBg, "bold 10px monospace", "center");
      }

      ctx.restore();

      // ── 2. Wykres ω(t) z porównaniem 3 brył ──
      const padL = 50, padR = 18, padT = 26, padB = 50;
      const gx = plotBox.x + padL, gy = plotBox.y + padT;
      const gw = Math.max(110, plotBox.w - padL - padR);
      const gh = Math.max(100, plotBox.h - padT - padB);
      const tMax = 4.0;
      const epsMax = Math.max(8, (ph.M / (0.4 * state.m * state.R * state.R)) * 1.08);
      const omMax = Math.max(16, Math.ceil((epsMax * tMax) / 10) * 10);
      const Xt = (tt) => gx + (tt / tMax) * gw;
      const Yo = (oo) => gy + gh - (Math.min(omMax, oo) / omMax) * gh;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, gx, gy, gw, gh, 4);
      ctx.fill();

      ctx.strokeStyle = th.gridCol; ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const px = Xt(i);
        ctx.beginPath(); ctx.moveTo(px, gy); ctx.lineTo(px, gy + gh); ctx.stroke();
      }
      for (let j = 0; j <= 4; j++) {
        const py = gy + (gh * j) / 4;
        ctx.beginPath(); ctx.moveTo(gx, py); ctx.lineTo(gx + gw, py); ctx.stroke();
      }

      // Krzywe dla wszystkich trzech brył
      const paletteMap = { cylinder: th.blueCol, hoop: th.heatCol, sphere: th.greenCol };
      ["sphere", "cylinder", "hoop"].forEach((key) => {
        const I_k = SHAPES[key].c * state.m * state.R * state.R;
        const eps_k = I_k > 0 ? ph.M / I_k : 0;
        const active = key === state.shape;
        ctx.strokeStyle = paletteMap[key];
        ctx.lineWidth = active ? 2.8 : 1.3;
        if (!active) ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(Xt(0), Yo(0));
        ctx.lineTo(Xt(tMax), Yo(eps_k * tMax));
        ctx.stroke();
        ctx.setLineDash([]);

        // Etykieta na końcu krzywej
        const endY = Yo(eps_k * tMax);
        const shortName = key === "cylinder" ? "walec" : key === "hoop" ? "obręcz" : "kula";
        drawHaloText(ctx, shortName, Xt(tMax) - 4, Math.max(gy + 10, endY - 5), paletteMap[key], th.plateBg, active ? "bold 10px sans-serif" : "10px sans-serif", "right");
      });

      // Punkt bieżący
      const mx = Xt(state.t), my = Yo(ph.omega);
      ctx.setLineDash([3, 3]); ctx.strokeStyle = paletteMap[state.shape]; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, gy + gh); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = paletteMap[state.shape]; ctx.stroke();

      // Ramka osi i etykiety
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();

      ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      for (let j = 0; j <= 4; j++) {
        const ov = (omMax * j) / 4;
        ctx.fillText(String(Math.round(ov)), gx - 6, Yo(ov));
      }
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [0, 1, 2, 3, 4].forEach((tt) => ctx.fillText(String(tt), Xt(tt), gy + gh + 6));
      drawHaloText(ctx, "ω [rad/s]", gx + 4, gy - 11, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "left");
      drawHaloText(ctx, "t [s]", gx + gw / 2, gy + gh + 24, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "center", "top");
      drawHaloText(ctx, `ε = ${fmtHalfUp(ph.eps, 2)} rad/s²`, gx + gw, gy - 11, paletteMap[state.shape], th.surfaceBg, "600 10px monospace", "right");
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.viewMode === "anim" && state.playing) {
        const ph = computePhysics();
        state.t += dt * 0.7;
        if (state.t > 4.0) state.t = 0;
        state.theta = (state.theta + Math.min(6, ph.omega) * dt * 0.35) % (Math.PI * 2);
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    shapeBtns.forEach((b) => b.addEventListener("click", () => { state.shape = b.dataset.shape; draw(); }));
    presetBtns.forEach((b) => b.addEventListener("click", () => {
      state.shape = b.dataset.preset;
      state.m = 2.0; state.R = 0.50; state.F = 4.0;
      draw();
    }));
    mIn.addEventListener("input", () => { state.m = Number(mIn.value); draw(); });
    rIn.addEventListener("input", () => { state.R = Number(rIn.value); draw(); });
    fIn.addEventListener("input", () => { state.F = Number(fIn.value); draw(); });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        state.F = Math.max(0, Math.min(20, state.F + (e.key === "ArrowRight" ? 0.5 : -0.5)));
        draw();
      }
    });

    bindModeControls(root, state, () => draw(), () => {
      state.viewMode = "anim"; state.playing = true;
      state.shape = "cylinder"; state.m = 2.0; state.R = 0.50; state.F = 4.0; state.t = 1.5; state.theta = 0.9;
    });

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);
    return { stop: () => { stopped = true; cancelAnimationFrame(rafId); observer.disconnect(); }, redraw: draw };
  }

  /* ===================================================================
     3. G3 — Prawo Hubble'a (v = H₀·d) i przesunięcie ku czerwieni (z)
     =================================================================== */
  function mountHubbleExpansionSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja G3 · Kosmologia i ekspansja Wszechświata</p>
            <h3 class="sim-title">Prawo Hubble'a (<i>v</i> = <i>H</i><sub>0</sub>·<i>d</i>) i przesunięcie ku czerwieni <i>z</i></h3>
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
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Siatka rozszerzających się galaktyk 2D z wybieralną galaktyką obserwatora oraz porównanie linii widmowych wodoru Hα i Hβ"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Odległość <i>d</i> <b class="mono" data-value="d" aria-hidden="true"></b></span>
            <input type="range" min="10" max="300" step="5" value="100" data-param="d">
          </label>
          <label class="sim-range-wrap">
            <span>Stała <i>H</i><sub>0</sub> <b class="mono" data-value="H0" aria-hidden="true"></b></span>
            <input type="range" min="65" max="75" step="1" value="70" data-param="H0">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Presety odległości i obserwatora">
          <button type="button" class="sim-preset" data-preset="d100" aria-pressed="true">d = 100 Mpc</button>
          <button type="button" class="sim-preset" data-preset="d200" aria-pressed="false">d = 200 Mpc</button>
          <button type="button" class="sim-preset" data-preset="obsShift" aria-pressed="false">Zmień obserwatora</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Prędkość ucieczki <i>v</i></span><strong class="mono" data-result="v"></strong></div>
          <div><span>Redshift <i>z</i> = <i>v</i>/<i>c</i></span><strong class="mono" data-result="z"></strong></div>
          <div><span><i>λ</i><sub>obs</sub>(Hα)</span><strong class="mono" data-result="ha"></strong></div>
          <div><span><i>λ</i><sub>obs</sub>(Hβ)</span><strong class="mono" data-result="hb"></strong></div>
          <div><span>Obserwator</span><strong class="mono" data-result="obs"></strong></div>
        </div>
        <p class="sim-hint">Kliknij dowolną galaktykę na siatce (lub przycisk „Zmień obserwatora”), aby zobaczyć, że z każdej galaktyki pozostałe oddalają się tak samo — ekspansja nie ma wyróżnionego środka.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const dIn = root.querySelector('[data-param="d"]');
    const hIn = root.querySelector('[data-param="H0"]');
    const dVal = root.querySelector('[data-value="d"]');
    const hVal = root.querySelector('[data-value="H0"]');
    const outV = root.querySelector('[data-result="v"]');
    const outZ = root.querySelector('[data-result="z"]');
    const outHa = root.querySelector('[data-result="ha"]');
    const outHb = root.querySelector('[data-result="hb"]');
    const outObs = root.querySelector('[data-result="obs"]');
    const presetBtns = [...root.querySelectorAll("[data-preset]")];

    const HALPHA_0 = 656.3;
    const HBETA_0 = 486.1;

    // 5×5 siatka galaktyk we współrzędnych współporuszających [-2..2]
    const galaxies = [];
    for (let gy = -2; gy <= 2; gy++) {
      for (let gx = -2; gx <= 2; gx++) {
        galaxies.push({ id: galaxies.length, gx, gy, label: `G${gx + 3}${gy + 3}` });
      }
    }
    const CENTER_OBS = 12; // (0,0)

    const state = {
      viewMode: "anim",
      playing: true,
      d: 100,
      H0: 70,
      obsIdx: CENTER_OBS,
      phase: 0,
      preset: "d100"
    };

    let lastGalScreen = [];
    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const v = state.H0 * state.d;              // km/s
      const z = v / C_LIGHT_KMS;                 // z = v / c (c = 300 000 km/s)
      const lamHa = HALPHA_0 * (1 + z);
      const lamHb = HBETA_0 * (1 + z);
      return { v, z, lamHa, lamHb, obs: galaxies[state.obsIdx] };
    }

    function syncUI(ph) {
      dIn.value = String(state.d);
      hIn.value = String(state.H0);
      dVal.textContent = `${state.d} Mpc`;
      hVal.textContent = `${state.H0} km/(s·Mpc)`;

      outV.textContent = `${fmtIntSpace(ph.v)} km/s`;
      outZ.textContent = fmtHalfUp(ph.z, 4);
      outHa.textContent = `${fmtHalfUp(ph.lamHa, 1)} nm`;
      outHb.textContent = `${fmtHalfUp(ph.lamHb, 1)} nm`;
      outObs.textContent = ph.obs.id === CENTER_OBS ? "Droga Mleczna" : `Galaktyka ${ph.obs.label}`;

      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === state.preset)));
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 620) < 540;
      const cssH = compact ? 515 : 340;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      const gridBox = compact
        ? { x: 14, y: 12, w: w - 28, h: 250 }
        : { x: 14, y: 12, w: Math.round(w * 0.50), h: h - 24 };
      const specBox = compact
        ? { x: 14, y: 274, w: w - 28, h: h - 286 }
        : { x: gridBox.x + gridBox.w + 14, y: 12, w: w - gridBox.w - 42, h: h - 24 };

      // ── 1. Siatka rozszerzających się galaktyk 2D ──
      const gcx = gridBox.x + gridBox.w / 2;
      const gcy = gridBox.y + gridBox.h / 2 + 8;
      const obs = ph.obs;
      const scaleAnim = 1 + 0.24 * state.phase;
      const baseStep = Math.min(gridBox.w, gridBox.h) * 0.145 * scaleAnim;

      ctx.save();
      ctx.fillStyle = th.isDark ? "#0D1117" : "#161B26";
      drawRoundedRect(ctx, gridBox.x, gridBox.y, gridBox.w, gridBox.h, 6);
      ctx.fill();

      // Clipping inside dark space box
      drawRoundedRect(ctx, gridBox.x, gridBox.y, gridBox.w, gridBox.h, 6);
      ctx.clip();

      // Siatka tła rozszerzająca się względem obserwatora
      ctx.strokeStyle = "rgba(154,180,220,0.14)";
      ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i++) {
        const sx = gcx + (i - obs.gx) * baseStep;
        ctx.beginPath(); ctx.moveTo(sx, gridBox.y); ctx.lineTo(sx, gridBox.y + gridBox.h); ctx.stroke();
        const sy = gcy + (i - obs.gy) * baseStep;
        ctx.beginPath(); ctx.moveTo(gridBox.x, sy); ctx.lineTo(gridBox.x + gridBox.w, sy); ctx.stroke();
      }

      lastGalScreen = [];
      galaxies.forEach((g) => {
        const relX = g.gx - obs.gx;
        const relY = g.gy - obs.gy;
        const sx = gcx + relX * baseStep;
        const sy = gcy + relY * baseStep;
        const dist = Math.hypot(relX, relY);
        lastGalScreen.push({ id: g.id, sx, sy });

        if (sx < gridBox.x - 16 || sx > gridBox.x + gridBox.w + 16 || sy < gridBox.y - 16 || sy > gridBox.y + gridBox.h + 16) return;

        // Strzałka ucieczki v = H₀·d
        if (dist > 0.01) {
          const arrowLen = Math.min(34, dist * 11 * (state.H0 / 70));
          const ux = relX / dist, uy = relY / dist;
          drawArrow(ctx, sx + ux * 6, sy + uy * 6, sx + ux * (6 + arrowLen), sy + uy * (6 + arrowLen), "#F07152", 1.7);
        }

        const isObs = g.id === state.obsIdx;
        ctx.beginPath();
        ctx.arc(sx, sy, isObs ? 7 : 4.2, 0, Math.PI * 2);
        ctx.fillStyle = isObs ? "#58A6FF" : "#F3E8C8";
        ctx.fill();
        if (isObs) {
          ctx.lineWidth = 2;
          ctx.strokeStyle = "#FFFFFF";
          ctx.stroke();
          drawHaloText(ctx, "Obserwator", sx, sy - 12, "#58A6FF", "#0D1117", "bold 10px sans-serif", "center");
        }
      });

      drawHaloText(
        ctx,
        `Ekspansja siatki · a(t) = ${fmtHalfUp(scaleAnim, 2)}`,
        gridBox.x + 10,
        gridBox.y + 18,
        "#CBD5E1",
        "#0D1117",
        "600 10.5px sans-serif",
        "left"
      );
      ctx.restore();

      // ── 2. Pasek widma Hα / Hβ + mały wykres v(d) ──
      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, specBox.x, specBox.y, specBox.w, specBox.h, 6);
      ctx.fill();

      const sPad = 14;
      const barX = specBox.x + sPad;
      const barW = Math.max(120, specBox.w - 2 * sPad);
      const barH = 22;
      const lamMin = 440, lamMax = 740;
      const LX = (lam) => barX + ((Math.max(lamMin, Math.min(lamMax, lam)) - lamMin) / (lamMax - lamMin)) * barW;

      ctx.fillStyle = th.inkMain;
      ctx.font = "600 10.5px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("Widmo wodoru: laboratorium vs galaktyka", barX, specBox.y + 18);

      // Pasek 1: Laboratorium
      const yLab = specBox.y + 32;
      ctx.fillStyle = "#181C24";
      drawRoundedRect(ctx, barX, yLab, barW, barH, 3);
      ctx.fill();
      [[HBETA_0, "#38BDF8", "Hβ"], [HALPHA_0, "#EF4444", "Hα"]].forEach(([lam, col, nm]) => {
        const px = LX(lam);
        ctx.strokeStyle = col; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(px, yLab + 2); ctx.lineTo(px, yLab + barH - 2); ctx.stroke();
        ctx.fillStyle = th.inkMuted; ctx.font = "9.5px monospace"; ctx.textAlign = "center";
        ctx.fillText(`${nm} ${fmtHalfUp(lam, 1)}`, px, yLab - 3);
      });
      ctx.fillStyle = th.inkMuted; ctx.font = "9.5px sans-serif"; ctx.textAlign = "left";
      ctx.fillText("Lab (z = 0)", barX, yLab + barH + 12);

      // Pasek 2: Przesunięte ku czerwieni
      const yObs = yLab + barH + 22;
      ctx.fillStyle = "#181C24";
      drawRoundedRect(ctx, barX, yObs, barW, barH, 3);
      ctx.fill();
      [[HBETA_0, ph.lamHb, "#38BDF8"], [HALPHA_0, ph.lamHa, "#EF4444"]].forEach(([l0, l1, col]) => {
        const p0 = LX(l0), p1 = LX(l1);
        ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 1.2; ctx.setLineDash([2, 2]);
        ctx.beginPath(); ctx.moveTo(p0, yObs + 2); ctx.lineTo(p0, yObs + barH - 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = col; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(p1, yObs + 2); ctx.lineTo(p1, yObs + barH - 2); ctx.stroke();
        if (p1 - p0 > 6) drawArrow(ctx, p0, yObs + barH / 2, p1 - 2, yObs + barH / 2, "#E0B354", 1.4);
      });
      ctx.fillStyle = th.heatCol; ctx.font = "bold 9.5px monospace"; ctx.textAlign = "left";
      ctx.fillText(`Obs (z = ${fmtHalfUp(ph.z, 4)}): Hα ${fmtHalfUp(ph.lamHa, 1)} nm`, barX, yObs + barH + 12);

      // Mini wykres v(d)
      const gPadL = 48, gPadR = 14, gPadB = 34;
      const gx = specBox.x + gPadL;
      const gy = yObs + barH + 38;
      const gw = Math.max(100, specBox.w - gPadL - gPadR);
      const gh = Math.max(54, specBox.y + specBox.h - gy - gPadB);

      if (gh > 40) {
        const dMax = 300, vMax = 24000;
        const Xd = (dd) => gx + (dd / dMax) * gw;
        const Yv = (vv) => gy + gh - (Math.min(vMax, vv) / vMax) * gh;

        ctx.fillStyle = th.surfaceBg;
        drawRoundedRect(ctx, gx, gy, gw, gh, 3);
        ctx.fill();

        ctx.strokeStyle = th.gridCol; ctx.lineWidth = 1;
        [0, 100, 200, 300].forEach((dd) => {
          ctx.beginPath(); ctx.moveTo(Xd(dd), gy); ctx.lineTo(Xd(dd), gy + gh); ctx.stroke();
        });
        ctx.strokeStyle = th.blueCol; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(Xd(0), Yv(0)); ctx.lineTo(Xd(dMax), Yv(state.H0 * dMax)); ctx.stroke();

        const mx = Xd(state.d), my = Yv(ph.v);
        ctx.beginPath(); ctx.arc(mx, my, 4.8, 0, Math.PI * 2);
        ctx.fillStyle = th.heatCol; ctx.fill();
        ctx.lineWidth = 1.6; ctx.strokeStyle = th.surfaceBg; ctx.stroke();

        ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();

        ctx.fillStyle = th.inkMuted; ctx.font = "9.5px monospace";
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        [0, 12, 24].forEach((kv) => ctx.fillText(`${kv}k`, gx - 5, Yv(kv * 1000)));
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        [0, 100, 200, 300].forEach((dd) => ctx.fillText(String(dd), Xd(dd), gy + gh + 4));
        drawHaloText(ctx, "d [Mpc]", gx + gw / 2, gy + gh + 17, th.inkMain, th.plateBg, "italic 10.5px Georgia,serif", "center", "top");
        drawHaloText(ctx, "v [km/s]", gx + 4, gy - 8, th.inkMain, th.plateBg, "italic 10px Georgia,serif", "left");
      }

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

    dIn.addEventListener("input", () => { state.d = Number(dIn.value); state.preset = ""; draw(); });
    hIn.addEventListener("input", () => { state.H0 = Number(hIn.value); state.preset = ""; draw(); });

    presetBtns.forEach((b) => {
      b.addEventListener("click", () => {
        const key = b.dataset.preset;
        state.preset = key;
        if (key === "d100") { state.d = 100; state.H0 = 70; }
        else if (key === "d200") { state.d = 200; state.H0 = 70; }
        else if (key === "obsShift") {
          const candidates = [6, 8, 12, 16, 18];
          const curPos = candidates.indexOf(state.obsIdx);
          state.obsIdx = candidates[(curPos + 1) % candidates.length];
        }
        draw();
      });
    });

    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      let best = null, bestDist = 20;
      lastGalScreen.forEach((g) => {
        const d = Math.hypot(px - g.sx, py - g.sy);
        if (d < bestDist) { bestDist = d; best = g; }
      });
      if (best) {
        state.obsIdx = best.id;
        state.preset = "obsShift";
        draw();
      }
    });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        state.d = Math.max(10, Math.min(300, state.d + (e.key === "ArrowRight" ? 10 : -10)));
        state.preset = "";
        draw();
      }
    });

    bindModeControls(root, state, () => draw(), () => {
      state.viewMode = "anim"; state.playing = true;
      state.d = 100; state.H0 = 70; state.obsIdx = CENTER_OBS; state.phase = 0; state.preset = "d100";
    });

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);
    return { stop: () => { stopped = true; cancelAnimationFrame(rafId); observer.disconnect(); }, redraw: draw };
  }

  /* ===================================================================
     4. D1 — Ruch harmoniczny: koło fazowe, F = −kx oraz x(t), v(t), a(t)
     =================================================================== */
  function mountHarmonicForceSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja D1 · Drgania harmoniczne</p>
            <h3 class="sim-title">Koło fazowe, siła <i>F</i> = −<i>kx</i> oraz przebiegi <i>x</i>(<i>t</i>), <i>v</i>(<i>t</i>), <i>a</i>(<i>t</i>)</h3>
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
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Koło fazowe z rzutem na oś x oraz zsynchronizowane wykresy wychylenia x(t), prędkości v(t) i przyspieszenia a(t)"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Amplituda <i>A</i> <b class="mono" data-value="A" aria-hidden="true"></b></span>
            <input type="range" min="2" max="12" step="0.5" value="10" data-param="A">
          </label>
          <label class="sim-range-wrap">
            <span>Częstość kołowa <i>ω</i> <b class="mono" data-value="w" aria-hidden="true"></b></span>
            <input type="range" min="1.0" max="6.0" step="0.2" value="2.0" data-param="w">
          </label>
          <label class="sim-range-wrap">
            <span>Faza <i>φ</i> <b class="mono" data-value="phi" aria-hidden="true"></b></span>
            <input type="range" min="0" max="360" step="5" value="0" data-param="phi">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Charakterystyczne fazy ruchu">
          <button type="button" class="sim-preset" data-preset="pos" aria-pressed="true">x = +A</button>
          <button type="button" class="sim-preset" data-preset="zero" aria-pressed="false">x = 0 (v &gt; 0)</button>
          <button type="button" class="sim-preset" data-preset="neg" aria-pressed="false">x = −A</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Wychylenie <i>x</i></span><strong class="mono" data-result="x"></strong></div>
          <div><span>Prędkość <i>v</i></span><strong class="mono" data-result="v"></strong></div>
          <div><span>Przyspieszenie <i>a</i></span><strong class="mono" data-result="a"></strong></div>
          <div><span>Faza <i>φ</i></span><strong class="mono" data-result="phi"></strong></div>
          <div><span>Okres <i>T</i> = 2π/<i>ω</i></span><strong class="mono" data-result="T"></strong></div>
        </div>
        <p class="sim-hint">Prędkość <i>v</i> wyprzedza wychylenie <i>x</i> o +90°, a przyspieszenie <i>a</i> = −<i>ω</i>²<i>x</i> jest przesunięte w fazie o 180° (zawsze skierowane do położenia równowagi).</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const aIn = root.querySelector('[data-param="A"]');
    const wIn = root.querySelector('[data-param="w"]');
    const pIn = root.querySelector('[data-param="phi"]');
    const aVal = root.querySelector('[data-value="A"]');
    const wVal = root.querySelector('[data-value="w"]');
    const pVal = root.querySelector('[data-value="phi"]');
    const outX = root.querySelector('[data-result="x"]');
    const outV = root.querySelector('[data-result="v"]');
    const outA = root.querySelector('[data-result="a"]');
    const outPhi = root.querySelector('[data-result="phi"]');
    const outT = root.querySelector('[data-result="T"]');
    const presetBtns = [...root.querySelectorAll("[data-preset]")];

    const state = {
      viewMode: "anim",
      playing: true,
      A: 10.0,
      w: 2.0,
      phiDeg: 0,
      preset: "pos"
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function computePhysics() {
      const phi = (state.phiDeg * Math.PI) / 180;
      const x = state.A * Math.cos(phi);
      const v = -state.A * state.w * Math.sin(phi);
      const a = -state.A * state.w * state.w * Math.cos(phi);
      const T = (2 * Math.PI) / state.w;
      return { phi, x, v, a, T };
    }

    function syncUI(ph) {
      aIn.value = String(state.A);
      wIn.value = String(state.w);
      pIn.value = String(Math.round(state.phiDeg) % 361);
      aVal.textContent = `${fmtHalfUp(state.A, 1)} cm`;
      wVal.textContent = `${fmtHalfUp(state.w, 1)} rad/s`;
      pVal.textContent = `${Math.round(state.phiDeg)}°`;

      outX.textContent = `${fmtSigned(ph.x, 1)} cm`;
      outV.textContent = `${fmtSigned(ph.v, 1)} cm/s`;
      outA.textContent = `${fmtSigned(ph.a, 1)} cm/s²`;
      outPhi.textContent = `${Math.round(state.phiDeg)}°`;
      outT.textContent = `${fmtHalfUp(ph.T, 2)} s`;

      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === state.preset)));
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 620) < 540;
      const cssH = compact ? 500 : 320;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      const circBox = compact
        ? { x: 14, y: 12, w: w - 28, h: 240 }
        : { x: 14, y: 12, w: Math.round(w * 0.44), h: h - 24 };
      const plotBox = compact
        ? { x: 14, y: 262, w: w - 28, h: h - 274 }
        : { x: circBox.x + circBox.w + 14, y: 12, w: w - circBox.w - 42, h: h - 24 };

      // ── 1. Koło fazowe + rzut na oś x ──
      const cx = circBox.x + circBox.w / 2;
      const cy = circBox.y + circBox.h * 0.40;
      const rMax = Math.min(circBox.w * 0.34, circBox.h * 0.28);
      const R = Math.max(24, rMax * (state.A / 12));
      const px = cx + Math.cos(ph.phi) * R;
      const py = cy - Math.sin(ph.phi) * R;
      const axisY = circBox.y + circBox.h - 46;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, circBox.x, circBox.y, circBox.w, circBox.h, 6);
      ctx.fill();

      ctx.fillStyle = th.inkMuted; ctx.font = "600 10.5px sans-serif"; ctx.textAlign = "left";
      ctx.fillText("Koło fazowe i rzut na oś x", circBox.x + 10, circBox.y + 17);

      // Okrąg fazowy
      ctx.strokeStyle = th.lineSep; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();

      // Wektor promieniowy (fazor)
      drawArrow(ctx, cx, cy, px, py, th.blueCol, 2.5);
      ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = th.blueCol; ctx.fill();

      // Rzut pionowy
      ctx.setLineDash([4, 3]); ctx.strokeStyle = th.inkSubtle; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, axisY); ctx.stroke();
      ctx.setLineDash([]);

      // Oś x pod kołem
      const axSpan = rMax + 18;
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(cx - axSpan, axisY); ctx.lineTo(cx + axSpan, axisY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, axisY - 6); ctx.lineTo(cx, axisY + 6); ctx.stroke();
      ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText("−A", cx - rMax * (state.A / 12), axisY + 8);
      ctx.fillText("0", cx, axisY + 8);
      ctx.fillText("+A", cx + rMax * (state.A / 12), axisY + 8);

      // Kulka oscylatora na osi x
      ctx.beginPath(); ctx.arc(px, axisY, 7, 0, Math.PI * 2);
      ctx.fillStyle = th.blueCol; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = th.surfaceBg; ctx.stroke();

      // Wektory v i a (składowa F = −kx)
      const vMaxMag = state.A * state.w;
      const aMaxMag = state.A * state.w * state.w;
      if (Math.abs(ph.v) > 0.2) {
        const vl = (ph.v / vMaxMag) * 44;
        drawArrow(ctx, px, axisY - 14, px + vl, axisY - 14, th.greenCol, 2.2);
        drawHaloText(ctx, "v", px + vl + (vl > 0 ? 7 : -7), axisY - 11, th.greenCol, th.plateBg, "bold italic 10px Georgia,serif", "center");
      }
      if (Math.abs(ph.a) > 0.2) {
        const al = (ph.a / aMaxMag) * 44;
        drawArrow(ctx, px, axisY + 26, px + al, axisY + 26, th.heatCol, 2.2);
        drawHaloText(ctx, "a, F", px + al * 0.5, axisY + 38, th.heatCol, th.plateBg, "bold 9.5px sans-serif", "center");
      }

      ctx.restore();

      // ── 2. Przebiegi znormalizowane x(t), v(t), a(t) ──
      const pL = 44, pR = 16, pT = 28, pB = 50;
      const gx = plotBox.x + pL, gy = plotBox.y + pT;
      const gw = Math.max(110, plotBox.w - pL - pR);
      const gh = Math.max(110, plotBox.h - pT - pB);
      const midY = gy + gh / 2;
      const ampY = gh * 0.39;
      const Xdeg = (deg) => gx + (deg / 360) * gw;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, gx, gy, gw, gh, 4);
      ctx.fill();

      ctx.strokeStyle = th.gridCol; ctx.lineWidth = 1;
      [0, 90, 180, 270, 360].forEach((d) => {
        ctx.beginPath(); ctx.moveTo(Xdeg(d), gy); ctx.lineTo(Xdeg(d), gy + gh); ctx.stroke();
      });
      ctx.strokeStyle = th.lineSep; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(gx, midY); ctx.lineTo(gx + gw, midY); ctx.stroke();

      const drawWave = (fn, col, lw, dash = []) => {
        ctx.save();
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash);
        ctx.beginPath();
        for (let k = 0; k <= 90; k++) {
          const deg = (360 * k) / 90;
          const r = (deg * Math.PI) / 180;
          const xx = Xdeg(deg), yy = midY - fn(r) * ampY;
          if (k === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
        }
        ctx.stroke();
        ctx.restore();
      };

      drawWave((r) => Math.cos(r), th.blueCol, 2.6);
      drawWave((r) => -Math.sin(r), th.greenCol, 2.2);
      drawWave((r) => -Math.cos(r), th.heatCol, 2.0, [5, 3]);

      // Kursor fazy
      const cxCur = Xdeg(state.phiDeg);
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.3; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(cxCur, gy); ctx.lineTo(cxCur, gy + gh); ctx.stroke();
      ctx.setLineDash([]);

      [
        [Math.cos(ph.phi), th.blueCol],
        [-Math.sin(ph.phi), th.greenCol],
        [-Math.cos(ph.phi), th.heatCol]
      ].forEach(([val, col]) => {
        ctx.beginPath(); ctx.arc(cxCur, midY - val * ampY, 4.6, 0, Math.PI * 2);
        ctx.fillStyle = th.surfaceBg; ctx.fill();
        ctx.lineWidth = 2.2; ctx.strokeStyle = col; ctx.stroke();
      });

      // Ramka osi
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();

      // Etykiety i legenda
      ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText("+1", gx - 6, midY - ampY);
      ctx.fillText("0", gx - 6, midY);
      ctx.fillText("−1", gx - 6, midY + ampY);
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [0, 90, 180, 270, 360].forEach((d) => ctx.fillText(`${d}°`, Xdeg(d), gy + gh + 6));
      drawHaloText(ctx, "φ [°] (znormalizowane x/A, v/v_max, a/a_max)", gx + gw / 2, gy + gh + 24, th.inkMain, th.surfaceBg, "10.5px sans-serif", "center", "top");

      drawHaloText(ctx, "— x(t)", gx + 4, gy - 11, th.blueCol, th.surfaceBg, "bold 10.5px sans-serif", "left");
      drawHaloText(ctx, "— v(t) (+90°)", gx + 62, gy - 11, th.greenCol, th.surfaceBg, "bold 10.5px sans-serif", "left");
      drawHaloText(ctx, "-- a(t) (180°)", gx + 150, gy - 11, th.heatCol, th.surfaceBg, "bold 10.5px sans-serif", "left");
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.viewMode === "anim" && state.playing) {
        state.phiDeg = (state.phiDeg + (state.w * dt * 180) / Math.PI * 0.45) % 360;
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    const modeCtrl = bindModeControls(root, state, () => draw(), () => {
      state.viewMode = "anim"; state.playing = true;
      state.A = 10.0; state.w = 2.0; state.phiDeg = 0; state.preset = "pos";
    });

    aIn.addEventListener("input", () => { state.A = Number(aIn.value); draw(); });
    wIn.addEventListener("input", () => { state.w = Number(wIn.value); draw(); });
    pIn.addEventListener("input", () => { state.phiDeg = Number(pIn.value); state.preset = ""; draw(); });

    const PRESETS = {
      pos: 0,
      zero: 270,
      neg: 180
    };
    presetBtns.forEach((b) => {
      b.addEventListener("click", () => {
        state.phiDeg = PRESETS[b.dataset.preset];
        state.preset = b.dataset.preset;
        state.playing = false;
        modeCtrl.syncPlayUI();
        draw();
      });
    });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        state.phiDeg = (state.phiDeg + (e.key === "ArrowRight" ? 10 : 350)) % 360;
        state.preset = "";
        draw();
      }
    });

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);
    return { stop: () => { stopped = true; cancelAnimationFrame(rafId); observer.disconnect(); }, redraw: draw };
  }

  /* ===================================================================
     5. E2 — Kondensator płaski (C = ε₀εᵣS/d) i dielektryk (U=const vs Q=const)
     =================================================================== */
  function mountCapacitorInductionSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja E2 · Elektrostatyka i pojemność elektryczna</p>
            <h3 class="sim-title">Kondensator płaski (<i>C</i> = <i>ε</i><sub>0</sub><i>ε</i><sub>r</sub><i>S</i>/<i>d</i>) i dielektryk</h3>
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
        <div class="sim-presets" role="group" aria-label="Warunek pracy kondensatora" style="margin-bottom:6px;">
          <button type="button" class="sim-preset" data-cmode="constU" aria-pressed="true">Podłączony do źródła (U = const)</button>
          <button type="button" class="sim-preset" data-cmode="constQ" aria-pressed="false">Odłączony (Q = const)</button>
        </div>
        <div class="sim-presets" role="group" aria-label="Wybór dielektryka" style="margin-bottom:8px;">
          <button type="button" class="sim-preset" data-er="1.0" aria-pressed="true">Próżnia (εᵣ = 1,0)</button>
          <button type="button" class="sim-preset" data-er="2.2" aria-pressed="false">Teflon (2,2)</button>
          <button type="button" class="sim-preset" data-er="4.0" aria-pressed="false">Szkło (4,0)</button>
          <button type="button" class="sim-preset" data-er="6.0" aria-pressed="false">Mika (6,0)</button>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Okładki kondensatora płaskiego z dipolami dielektryka w polu elektrycznym E oraz wykres słupkowy porównujący C, Q, U, E i W względem próżni"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Odległość <i>d</i> <b class="mono" data-value="d" aria-hidden="true"></b></span>
            <input type="range" min="1.0" max="5.0" step="0.2" value="2.0" data-param="d">
          </label>
          <label class="sim-range-wrap">
            <span>Pole <i>S</i> <b class="mono" data-value="S" aria-hidden="true"></b></span>
            <input type="range" min="50" max="200" step="10" value="100" data-param="S">
          </label>
          <label class="sim-range-wrap">
            <span>Napięcie <i>U</i><sub>0</sub> <b class="mono" data-value="U0" aria-hidden="true"></b></span>
            <input type="range" min="10" max="100" step="5" value="50" data-param="U0">
          </label>
        </div>
        <div class="sim-telemetry">
          <div><span>Pojemność <i>C</i></span><strong class="mono" data-result="C"></strong></div>
          <div><span>Ładunek <i>Q</i></span><strong class="mono" data-result="Q"></strong></div>
          <div><span>Napięcie <i>U</i></span><strong class="mono" data-result="U"></strong></div>
          <div><span>Natężenie <i>E</i></span><strong class="mono" data-result="E"></strong></div>
          <div><span>Energia <i>W</i></span><strong class="mono" data-result="W"></strong></div>
        </div>
        <p class="sim-hint">Włożenie dielektryka zwiększa pojemność <i>C</i> zawsze <i>ε</i><sub>r</sub> razy. Przy <i>U</i> = const źródło dopompowuje ładunek (<i>Q</i>, <i>W</i> rosną). Przy <i>Q</i> = const dipole osłabiają pole (<i>U</i>, <i>E</i>, <i>W</i> maleją).</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const dIn = root.querySelector('[data-param="d"]');
    const sIn = root.querySelector('[data-param="S"]');
    const uIn = root.querySelector('[data-param="U0"]');
    const dVal = root.querySelector('[data-value="d"]');
    const sVal = root.querySelector('[data-value="S"]');
    const uVal = root.querySelector('[data-value="U0"]');
    const outC = root.querySelector('[data-result="C"]');
    const outQ = root.querySelector('[data-result="Q"]');
    const outU = root.querySelector('[data-result="U"]');
    const outE = root.querySelector('[data-result="E"]');
    const outW = root.querySelector('[data-result="W"]');
    const cmodeBtns = [...root.querySelectorAll("[data-cmode]")];
    const erBtns = [...root.querySelectorAll("[data-er]")];

    const state = {
      viewMode: "anim",
      playing: true,
      cmode: "constU",
      er: 1.0,
      dMm: 2.0,
      Scm2: 100,
      U0: 50,
      qLocked: null,
      clock: 0,
      probe: 0.35
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function capRef() {
      return EPS_0 * (state.Scm2 * 1e-4) / (state.dMm * 1e-3);
    }

    function computePhysics() {
      const C0 = capRef();
      const C = C0 * state.er;
      const dM = state.dMm * 1e-3;
      const Q0 = C0 * state.U0;
      const E0 = state.U0 / dM;
      const W0 = 0.5 * C0 * state.U0 * state.U0;

      let U, Q, E, W;
      if (state.cmode === "constU") {
        U = state.U0;
        Q = C * U;
        E = U / dM;
        W = 0.5 * C * U * U;
      } else {
        Q = state.qLocked !== null ? state.qLocked : Q0;
        U = Q / C;
        E = U / dM;
        W = 0.5 * (Q * Q) / C;
      }
      return {
        C, Q, U, E, W,
        C0, Q0, U0: state.U0, E0, W0,
        rC: C / C0, rQ: Q / Q0, rU: U / state.U0, rE: E / E0, rW: W / W0
      };
    }

    function syncUI(ph) {
      dIn.value = String(state.dMm);
      sIn.value = String(state.Scm2);
      uIn.value = String(state.U0);
      uIn.disabled = state.cmode === "constQ";
      dVal.textContent = `${fmtHalfUp(state.dMm, 1)} mm`;
      sVal.textContent = `${Math.round(state.Scm2)} cm²`;
      uVal.textContent = state.cmode === "constQ" ? `${fmtHalfUp(ph.U, 1)} V (Q=const)` : `${Math.round(state.U0)} V`;

      outC.textContent = `${fmtHalfUp(ph.C * 1e12, 2)} pF`;
      outQ.textContent = `${fmtHalfUp(ph.Q * 1e9, 3)} nC`;
      outU.textContent = `${fmtHalfUp(ph.U, 2)} V`;
      outE.textContent = `${fmtHalfUp(ph.E / 1e3, 2)} kV/m`;
      outW.textContent = `${fmtHalfUp(ph.W * 1e9, 2)} nJ`;

      cmodeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cmode === state.cmode)));
      erBtns.forEach((b) => b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.er) - state.er) < 0.05)));
    }

    function draw() {
      const th = courseTheme();
      const ph = computePhysics();
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 620) < 540;
      const cssH = compact ? 470 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      const capBox = compact
        ? { x: 14, y: 12, w: w - 28, h: 220 }
        : { x: 14, y: 12, w: Math.round(w * 0.50), h: h - 24 };
      const barBox = compact
        ? { x: 14, y: 244, w: w - 28, h: h - 256 }
        : { x: capBox.x + capBox.w + 14, y: 12, w: w - capBox.w - 42, h: h - 24 };

      // ── 1. Kondensator płaski + dipole ──
      const cx = capBox.x + capBox.w / 2;
      const cy = capBox.y + capBox.h / 2 + 8;
      const plateW = Math.min(capBox.w * 0.56, 120 + state.Scm2 * 0.42);
      const plateH = 12;
      const gap = Math.max(54, Math.min(118, 42 + state.dMm * 15));
      const yTop = cy - gap / 2 - plateH;
      const yBot = cy + gap / 2;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, capBox.x, capBox.y, capBox.w, capBox.h, 6);
      ctx.fill();

      ctx.fillStyle = th.inkMuted; ctx.font = "600 10.5px sans-serif"; ctx.textAlign = "left";
      ctx.fillText(state.cmode === "constU" ? "Źródło podłączone (U = const)" : "Źródło odłączone (Q = const)", capBox.x + 10, capBox.y + 17);

      // Przewody i wyłącznik
      const wireX = cx - plateW / 2 - 22;
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - plateW / 2, yTop + plateH / 2);
      ctx.lineTo(wireX, yTop + plateH / 2);
      ctx.lineTo(wireX, cy - 16);
      ctx.moveTo(cx - plateW / 2, yBot + plateH / 2);
      ctx.lineTo(wireX, yBot + plateH / 2);
      ctx.lineTo(wireX, cy + 16);
      ctx.stroke();

      if (state.cmode === "constU") {
        // Symbol źródła napięcia
        ctx.strokeStyle = th.goldCol; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(wireX - 10, cy - 5); ctx.lineTo(wireX + 10, cy - 5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(wireX - 5, cy + 5); ctx.lineTo(wireX + 5, cy + 5); ctx.stroke();
        ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(wireX, cy - 16); ctx.lineTo(wireX, cy - 5); ctx.moveTo(wireX, cy + 5); ctx.lineTo(wireX, cy + 16); ctx.stroke();
        ctx.fillStyle = th.goldCol; ctx.font = "bold 9.5px monospace"; ctx.textAlign = "center";
        ctx.fillText("U₀", wireX - 18, cy + 3);
      } else {
        // Rozwarty wyłącznik
        ctx.strokeStyle = th.heatCol; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(wireX, cy + 16); ctx.lineTo(wireX - 12, cy - 6); ctx.stroke();
        ctx.fillStyle = th.surfaceBg; ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(wireX, cy - 16, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(wireX, cy + 16, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // Dielektryk
      if (state.er > 1.01) {
        ctx.fillStyle = th.blueSoft;
        ctx.fillRect(cx - plateW / 2 + 4, yTop + plateH + 3, plateW - 8, gap - 6);
        ctx.strokeStyle = th.blueCol; ctx.lineWidth = 1.2;
        ctx.strokeRect(cx - plateW / 2 + 4, yTop + plateH + 3, plateW - 8, gap - 6);

        // Animowane dipole (- na górze, + na dole przy górnej dodatniej okładce)
        const cols = 5, rows = 2;
        const alignStrength = Math.min(1, 0.35 + (state.er - 1) * 0.14);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const dx = cx - plateW / 2 + 18 + ((plateW - 36) * c) / (cols - 1);
            const dy = yTop + plateH + 16 + ((gap - 32) * r) / Math.max(1, rows - 1);
            const jitter = Math.max(0.2, 1 - alignStrength) * 0.7 * Math.sin(state.clock * 2.2 + c * 1.7 + r * 2.3);
            ctx.save();
            ctx.translate(dx, dy);
            ctx.rotate(jitter);
            // ujemna góra
            ctx.fillStyle = th.blueCol;
            ctx.beginPath(); ctx.arc(0, -5, 4.2, 0, Math.PI * 2); ctx.fill();
            // dodatni dół
            ctx.fillStyle = th.heatCol;
            ctx.beginPath(); ctx.arc(0, 5, 4.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#FFFFFF";
            ctx.font = "bold 7px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("−", 0, -5); ctx.fillText("+", 0, 5);
            ctx.restore();
          }
        }
      } else {
        // Linie pola E w próżni
        for (let i = 0; i < 4; i++) {
          const ex = cx - plateW / 2 + 24 + ((plateW - 48) * i) / 3;
          drawArrow(ctx, ex, yTop + plateH + 4, ex, yBot - 4, th.goldCol, 1.5);
        }

        // Dodatni ładunek próbny: ruch jednostajnie przyspieszony od okładki (+) do (−)
        const qy = yTop + plateH + 10 + (gap - 20) * state.probe * state.probe;
        ctx.fillStyle = th.heatCol;
        ctx.beginPath(); ctx.arc(cx, qy, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#FFFFFF"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("+", cx, qy);
      }

      // Górna okładka (+) i dolna (−)
      ctx.fillStyle = th.isDark ? "#4B5563" : "#7B8794";
      drawRoundedRect(ctx, cx - plateW / 2, yTop, plateW, plateH, 2); ctx.fill();
      drawRoundedRect(ctx, cx - plateW / 2, yBot, plateW, plateH, 2); ctx.fill();
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.4;
      ctx.strokeRect(cx - plateW / 2, yTop, plateW, plateH);
      ctx.strokeRect(cx - plateW / 2, yBot, plateW, plateH);

      // Ładunki proporcjonalne do Q
      const nCh = Math.max(2, Math.min(11, Math.round(ph.rQ * 3)));
      ctx.font = "bold 10.5px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let i = 0; i < nCh; i++) {
        const qx = cx - plateW / 2 + 12 + ((plateW - 24) * i) / Math.max(1, nCh - 1);
        ctx.fillStyle = th.heatCol;
        ctx.fillText("+", qx, yTop - 8);
        ctx.fillStyle = th.blueCol;
        ctx.fillText("−", qx, yBot + plateH + 9);
      }

      // Etykieta pola E
      drawHaloText(ctx, `E = ${fmtHalfUp(ph.E / 1e3, 1)} kV/m`, cx + plateW / 2 + 8, cy, th.goldCol, th.plateBg, "bold 9.5px monospace", "left", "middle");
      ctx.restore();

      // ── 2. Słupki porównawcze C, Q, U, E, W względem próżni (εᵣ = 1) ──
      const bPadL = 22, bPadR = 16, bPadT = 34, bPadB = 46;
      const bx = barBox.x + bPadL, by = barBox.y + bPadT;
      const bw = Math.max(120, barBox.w - bPadL - bPadR);
      const bh = Math.max(100, barBox.h - bPadT - bPadB);
      const maxScale = 6.2;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, barBox.x, barBox.y, barBox.w, barBox.h, 6);
      ctx.fill();
      ctx.fillStyle = th.inkMain; ctx.font = "600 10.5px sans-serif"; ctx.textAlign = "left";
      ctx.fillText("Stosunek do próżni (εᵣ = 1,0)", barBox.x + 12, barBox.y + 18);

      // Linia odniesienia 1×
      const yOne = by + bh - (1.0 / maxScale) * bh;
      ctx.setLineDash([4, 3]); ctx.strokeStyle = th.inkSubtle; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(bx, yOne); ctx.lineTo(bx + bw, yOne); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = th.inkMuted; ctx.font = "9px monospace"; ctx.textAlign = "right";
      ctx.fillText("1×", bx - 3, yOne + 3);

      const items = [
        { k: "C", r: ph.rC, col: th.blueCol },
        { k: "Q", r: ph.rQ, col: th.heatCol },
        { k: "U", r: ph.rU, col: th.goldCol },
        { k: "E", r: ph.rE, col: th.greenCol },
        { k: "W", r: ph.rW, col: th.blueCol }
      ];
      const slotW = bw / items.length;
      const barItemW = Math.min(34, slotW * 0.62);

      items.forEach((it, idx) => {
        const cxI = bx + slotW * idx + slotW / 2;
        const barHgt = Math.max(4, (Math.min(maxScale, it.r) / maxScale) * bh);
        const topY = by + bh - barHgt;
        ctx.fillStyle = it.col;
        drawRoundedRect(ctx, cxI - barItemW / 2, topY, barItemW, barHgt, 3);
        ctx.fill();

        drawHaloText(ctx, `${fmtHalfUp(it.r, 2)}×`, cxI, topY - 5, th.inkMain, th.plateBg, "bold 9.5px monospace", "center");
        ctx.fillStyle = th.inkMain; ctx.font = "italic bold 12px Georgia,serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.fillText(it.k, cxI, by + bh + 8);
      });

      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.stroke();
      ctx.restore();
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.viewMode === "anim" && state.playing) {
        state.clock += dt;
        // czas przelotu ładunku próbnego maleje jak 1/√E
        state.probe = (state.probe + dt * 0.6 * Math.sqrt(computePhysics().E / 25000)) % 1;
        draw();
      }
      rafId = requestAnimationFrame(step);
    }

    cmodeBtns.forEach((b) => {
      b.addEventListener("click", () => {
        const next = b.dataset.cmode;
        if (next === state.cmode) return;
        if (next === "constQ") {
          const ph = computePhysics();
          state.qLocked = ph.Q;
        } else {
          state.qLocked = null;
        }
        state.cmode = next;
        draw();
      });
    });

    erBtns.forEach((b) => b.addEventListener("click", () => { state.er = Number(b.dataset.er); draw(); }));
    dIn.addEventListener("input", () => { state.dMm = Number(dIn.value); draw(); });
    sIn.addEventListener("input", () => { state.Scm2 = Number(sIn.value); draw(); });
    uIn.addEventListener("input", () => { state.U0 = Number(uIn.value); draw(); });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        state.dMm = Math.max(1, Math.min(5, state.dMm + (e.key === "ArrowRight" ? 0.2 : -0.2)));
        draw();
      }
    });

    bindModeControls(root, state, () => draw(), () => {
      state.viewMode = "anim"; state.playing = true;
      state.cmode = "constU"; state.er = 1.0; state.dMm = 2.0; state.Scm2 = 100; state.U0 = 50; state.qLocked = null;
    });

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);
    return { stop: () => { stopped = true; cancelAnimationFrame(rafId); observer.disconnect(); }, redraw: draw };
  }

  /* ===================================================================
     6. P3 — Dioda półprzewodnikowa I(U) oraz metal i termistor NTC R(T)
     =================================================================== */
  function mountDiodeSemiconductorSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja P3 · Elementy nieliniowe i półprzewodniki</p>
            <h3 class="sim-title">Dioda półprzewodnikowa <i>I</i>(<i>U</i>) oraz metal i termistor NTC <i>R</i>(<i>T</i>)</h3>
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
        <div class="sim-presets" role="group" aria-label="Tryb symulacji" style="margin-bottom:6px;">
          <button type="button" class="sim-preset" data-pmode="diode" aria-pressed="true">Dioda I(U)</button>
          <button type="button" class="sim-preset" data-pmode="ntc" aria-pressed="false">Metal i termistor R(T)</button>
        </div>
        <div class="sim-presets" role="group" aria-label="Typ diody" data-group="diode" style="margin-bottom:8px;">
          <button type="button" class="sim-preset" data-dtype="si" aria-pressed="true">Dioda Si (U_p = 0,7 V)</button>
          <button type="button" class="sim-preset" data-dtype="led" aria-pressed="false">Dioda LED (U_p = 2,0 V)</button>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Schemat obwodu z diodą lub porównanie przewodników i wykres charakterystyki I(U) albo R(T)"></canvas>
        </div>
        <div class="sim-controls" data-ctrl="diode">
          <label class="sim-range-wrap">
            <span>Napięcie <i>U</i> <b class="mono" data-value="U" aria-hidden="true"></b></span>
            <input type="range" min="-5.0" max="2.5" step="0.1" value="1.0" data-param="U">
          </label>
        </div>
        <div class="sim-controls" data-ctrl="ntc" hidden>
          <label class="sim-range-wrap">
            <span>Temperatura <i>T</i> <b class="mono" data-value="T" aria-hidden="true"></b></span>
            <input type="range" min="0" max="120" step="1" value="20" data-param="T">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Presety diody" data-group="diode-presets">
          <button type="button" class="sim-preset" data-preset="rev">Si: −3,0 V (zaporowo)</button>
          <button type="button" class="sim-preset" data-preset="fwd">Si: +1,0 V (przewodzenie)</button>
          <button type="button" class="sim-preset" data-preset="led">LED: +2,5 V</button>
        </div>
        <div class="sim-telemetry" data-tel="diode">
          <div><span>Napięcie <i>U</i></span><strong class="mono" data-result="U"></strong></div>
          <div><span>Prąd <i>I</i></span><strong class="mono" data-result="I"></strong></div>
          <div><span>Napięcie progowe <i>U</i><sub>p</sub></span><strong class="mono" data-result="Up"></strong></div>
          <div><span>Opór <i>R</i><sub>s</sub></span><strong class="mono">100 Ω</strong></div>
          <div><span>Stan pracy</span><strong class="mono" data-result="state"></strong></div>
        </div>
        <div class="sim-telemetry" data-tel="ntc" hidden>
          <div><span>Temperatura <i>T</i></span><strong class="mono" data-result="T"></strong></div>
          <div><span>Opór metalu <i>R</i><sub>metal</sub></span><strong class="mono" data-result="Rmet"></strong></div>
          <div><span>Opór termistora <i>R</i><sub>NTC</sub></span><strong class="mono" data-result="Rntc"></strong></div>
          <div><span>Zmiana metalu</span><strong class="mono">rośnie liniowo</strong></div>
          <div><span>Zmiana NTC</span><strong class="mono">spada wykładniczo</strong></div>
        </div>
        <p class="sim-hint">Model odcinkowo-liniowy diody z opornikiem ochronnym <i>R</i><sub>s</sub> = 100 Ω: <i>I</i> = 0 dla <i>U</i> ≤ <i>U</i><sub>p</sub>, oraz <i>I</i> = (<i>U</i> − <i>U</i><sub>p</sub>)/<i>R</i><sub>s</sub> dla <i>U</i> &gt; <i>U</i><sub>p</sub>.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const uIn = root.querySelector('[data-param="U"]');
    const tIn = root.querySelector('[data-param="T"]');
    const uVal = root.querySelector('[data-value="U"]');
    const tVal = root.querySelector('[data-value="T"]');
    const pmodeBtns = [...root.querySelectorAll("[data-pmode]")];
    const dtypeBtns = [...root.querySelectorAll("[data-dtype]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];
    const diodeGroup = root.querySelector('[data-group="diode"]');
    const diodePresets = root.querySelector('[data-group="diode-presets"]');
    const ctrlDiode = root.querySelector('[data-ctrl="diode"]');
    const ctrlNtc = root.querySelector('[data-ctrl="ntc"]');
    const telDiode = root.querySelector('[data-tel="diode"]');
    const telNtc = root.querySelector('[data-tel="ntc"]');

    const RS = 100; // Ω
    const state = {
      viewMode: "anim",
      playing: true,
      pmode: "diode",
      dtype: "si",
      U: 1.0,
      T: 20,
      clock: 0
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function diodeCurrent(U, Up) {
      return U <= Up ? 0 : ((U - Up) / RS) * 1000; // mA
    }

    function rMetal(Tc) {
      return 100 * (1 + 0.004 * (Tc - 20));
    }

    function rNtc(Tc) {
      return 1000 * Math.exp(3500 * (1 / (Tc + 273.15) - 1 / 293.15));
    }

    function syncUI() {
      const isDiode = state.pmode === "diode";
      diodeGroup.hidden = !isDiode;
      diodePresets.hidden = !isDiode;
      ctrlDiode.hidden = !isDiode;
      telDiode.hidden = !isDiode;
      ctrlNtc.hidden = isDiode;
      telNtc.hidden = isDiode;

      pmodeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pmode === state.pmode)));
      dtypeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.dtype === state.dtype)));

      const Up = state.dtype === "si" ? 0.7 : 2.0;
      const I = diodeCurrent(state.U, Up);
      uIn.value = String(state.U);
      uVal.textContent = `${fmtSigned(state.U, 1)} V`;
      root.querySelector('[data-result="U"]').textContent = `${fmtSigned(state.U, 1)} V`;
      root.querySelector('[data-result="I"]').textContent = `${fmtHalfUp(I, 1)} mA`;
      root.querySelector('[data-result="Up"]').textContent = `${fmtHalfUp(Up, 1)} V`;
      root.querySelector('[data-result="state"]').textContent = state.U < 0 ? "zaporowo" : (state.U <= Up ? "poniżej progu" : "przewodzenie");

      tIn.value = String(state.T);
      tVal.textContent = `${Math.round(state.T)} °C`;
      root.querySelector('[data-result="T"]').textContent = `${Math.round(state.T)} °C`;
      root.querySelector('[data-result="Rmet"]').textContent = `${fmtHalfUp(rMetal(state.T), 1)} Ω`;
      root.querySelector('[data-result="Rntc"]').textContent = `${fmtHalfUp(rNtc(state.T), 1)} Ω`;

      const hintEl = root.querySelector(".sim-hint");
      if (hintEl) {
        hintEl.innerHTML = isDiode
          ? 'Model odcinkowo-liniowy diody z opornikiem ochronnym <i>R</i><sub>s</sub> = 100 Ω: <i>I</i> = 0 dla <i>U</i> ≤ <i>U</i><sub>p</sub>, oraz <i>I</i> = (<i>U</i> − <i>U</i><sub>p</sub>)/<i>R</i><sub>s</sub> dla <i>U</i> &gt; <i>U</i><sub>p</sub>.'
          : 'W metalu wzrost temperatury nasila drgania sieci krystalicznej, więc opór <i>R</i><sub>metal</sub>(<i>T</i>) rośnie liniowo. W termistorze NTC rośnie koncentracja swobodnych nośników, więc <i>R</i><sub>NTC</sub>(<i>T</i>) spada wykładniczo.';
      }
    }

    function drawDiode(ctx, w, h, compact, th) {
      const Up = state.dtype === "si" ? 0.7 : 2.0;
      const I = diodeCurrent(state.U, Up);

      const schBox = compact
        ? { x: 14, y: 12, w: w - 28, h: 175 }
        : { x: 14, y: 12, w: Math.round(w * 0.44), h: h - 24 };
      const plotBox = compact
        ? { x: 14, y: 198, w: w - 28, h: h - 210 }
        : { x: schBox.x + schBox.w + 14, y: 12, w: w - schBox.w - 42, h: h - 24 };

      // ── Schemat obwodu ──
      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, schBox.x, schBox.y, schBox.w, schBox.h, 6);
      ctx.fill();
      ctx.fillStyle = th.inkMuted; ctx.font = "600 10.5px sans-serif"; ctx.textAlign = "left";
      ctx.fillText(`Obwód z diodą ${state.dtype === "si" ? "Si" : "LED"} (R_s = 100 Ω)`, schBox.x + 10, schBox.y + 17);

      const lx = schBox.x + 42, rx = schBox.x + schBox.w - 42;
      const ty = schBox.y + 52, by = schBox.y + schBox.h - 32;
      const mx = (lx + rx) / 2, my = (ty + by) / 2;

      // Ramka przewodów
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 2;
      ctx.strokeRect(lx, ty, rx - lx, by - ty);

      // Animowane nośniki prądu (rysowane przed elementami, żeby nie nachodziły na napisy)
      if (I > 0.05) {
        const perim = 2 * ((rx - lx) + (by - ty));
        const speed = 28 + I * 8;
        for (let k = 0; k < 8; k++) {
          let dist = ((state.clock * speed) + (perim * k) / 8) % perim;
          let px, py;
          const tw = rx - lx, thh = by - ty;
          if (dist < tw) { px = lx + dist; py = ty; }
          else if (dist < tw + thh) { px = rx; py = ty + (dist - tw); }
          else if (dist < 2 * tw + thh) { px = rx - (dist - tw - thh); py = by; }
          else { px = lx; py = by - (dist - 2 * tw - thh); }
          ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = th.greenCol; ctx.fill();
        }
      }

      // Źródło po lewej
      ctx.fillStyle = th.plateBg; ctx.fillRect(lx - 14, my - 18, 28, 36);
      ctx.strokeStyle = th.goldCol; ctx.lineWidth = 2.6;
      const topPos = state.U >= 0;
      ctx.beginPath();
      ctx.moveTo(lx - (topPos ? 11 : 6), my - 5); ctx.lineTo(lx + (topPos ? 11 : 6), my - 5);
      ctx.moveTo(lx - (topPos ? 6 : 11), my + 5); ctx.lineTo(lx + (topPos ? 6 : 11), my + 5);
      ctx.stroke();
      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(lx, my - 18); ctx.lineTo(lx, my - 5); ctx.moveTo(lx, my + 5); ctx.lineTo(lx, my + 18); ctx.stroke();
      ctx.fillStyle = th.goldCol; ctx.font = "bold 9.5px monospace"; ctx.textAlign = "right";
      ctx.fillText(`${fmtSigned(state.U, 1)}V`, lx - 14, my + 4);

      // Opornik R_s u góry
      ctx.fillStyle = th.surfaceBg; ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.8;
      ctx.fillRect(mx - 24, ty - 9, 48, 18);
      ctx.strokeRect(mx - 24, ty - 9, 48, 18);
      ctx.fillStyle = th.inkMain; ctx.font = "9.5px monospace"; ctx.textAlign = "center";
      ctx.fillText("100 Ω", mx, ty + 3);

      // Dioda po prawej (skierowana w dół = przewodzenie dla U > 0)
      ctx.fillStyle = th.plateBg; ctx.fillRect(rx - 18, my - 16, 36, 32);
      if (state.dtype === "led" && I > 0.2) {
        const glow = Math.min(0.65, I / 6);
        const grd = ctx.createRadialGradient(rx, my, 4, rx, my, 28);
        grd.addColorStop(0, `rgba(240,113,82,${glow})`);
        grd.addColorStop(1, "rgba(240,113,82,0)");
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(rx, my, 28, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = I > 0 ? th.greenSoft : th.heatSoft;
      ctx.strokeStyle = I > 0 ? th.greenCol : th.heatCol; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(rx - 11, my - 11); ctx.lineTo(rx + 11, my - 11); ctx.lineTo(rx, my + 10); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx - 12, my + 10); ctx.lineTo(rx + 12, my + 10); ctx.stroke();
      ctx.restore();

      // ── Charakterystyka I(U) ──
      const pL = 48, pR = 16, pT = 26, pB = 50;
      const gx = plotBox.x + pL, gy = plotBox.y + pT;
      const gw = Math.max(110, plotBox.w - pL - pR);
      const gh = Math.max(100, plotBox.h - pT - pB);
      const uMin = -5, uMax = 2.5, iMax = 20;
      const Xu = (u) => gx + ((u - uMin) / (uMax - uMin)) * gw;
      const Yi = (ii) => gy + gh - (Math.min(iMax, ii) / iMax) * gh;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, gx, gy, gw, gh, 4);
      ctx.fill();

      ctx.strokeStyle = th.gridCol; ctx.lineWidth = 1;
      [-4, -2, 0, 1, 2].forEach((uu) => { ctx.beginPath(); ctx.moveTo(Xu(uu), gy); ctx.lineTo(Xu(uu), gy + gh); ctx.stroke(); });
      [0, 5, 10, 15, 20].forEach((ii) => { ctx.beginPath(); ctx.moveTo(gx, Yi(ii)); ctx.lineTo(gx + gw, Yi(ii)); ctx.stroke(); });

      // Oś U = 0
      ctx.strokeStyle = th.lineSep; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(Xu(0), gy); ctx.lineTo(Xu(0), gy + gh); ctx.stroke();

      // Krzywe Si i LED
      [["si", 0.7, th.blueCol], ["led", 2.0, th.heatCol]].forEach(([key, upk, col]) => {
        const active = key === state.dtype;
        ctx.strokeStyle = col; ctx.lineWidth = active ? 2.8 : 1.4;
        if (!active) ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(Xu(uMin), Yi(0)); ctx.lineTo(Xu(upk), Yi(0)); ctx.lineTo(Xu(uMax), Yi(diodeCurrent(uMax, upk)));
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Punkt pracy
      const mxPt = Xu(state.U), myPt = Yi(I);
      ctx.beginPath(); ctx.arc(mxPt, myPt, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = I > 0 ? th.greenCol : th.heatCol; ctx.stroke();

      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();

      ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      [0, 5, 10, 15, 20].forEach((ii) => ctx.fillText(String(ii), gx - 6, Yi(ii)));
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [-4, -2, 0, 1, 2].forEach((uu) => ctx.fillText(uu < 0 ? `−${Math.abs(uu)}` : String(uu), Xu(uu), gy + gh + 6));
      drawHaloText(ctx, "I [mA]", gx + 4, gy - 11, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "left");
      drawHaloText(ctx, "U [V]", gx + gw / 2, gy + gh + 24, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "center", "top");
      drawHaloText(ctx, `I = ${fmtHalfUp(I, 1)} mA`, gx + gw, gy - 11, I > 0 ? th.greenCol : th.heatCol, th.surfaceBg, "bold 10.5px monospace", "right");
      ctx.restore();
    }

    function drawNtc(ctx, w, h, compact, th) {
      const Rm = rMetal(state.T);
      const Rn = rNtc(state.T);
      const infoBox = compact
        ? { x: 14, y: 12, w: w - 28, h: 150 }
        : { x: 14, y: 12, w: Math.round(w * 0.36), h: h - 24 };
      const plotBox = compact
        ? { x: 14, y: 174, w: w - 28, h: h - 186 }
        : { x: infoBox.x + infoBox.w + 14, y: 12, w: w - infoBox.w - 42, h: h - 24 };

      // ── Mini porównanie słupkowe ──
      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, infoBox.x, infoBox.y, infoBox.w, infoBox.h, 6);
      ctx.fill();
      ctx.fillStyle = th.inkMain; ctx.font = "600 10.5px sans-serif"; ctx.textAlign = "left";
      ctx.fillText(`Opór w T = ${Math.round(state.T)} °C`, infoBox.x + 12, infoBox.y + 18);

      const pad = 20;
      const bw = (infoBox.w - 2 * pad - 20) / 2;
      const base = infoBox.y + infoBox.h - 32;
      const maxH = infoBox.h - 72;

      const hm = Math.max(8, (Rm / 160) * maxH);
      const hn = Math.max(8, (Math.min(2000, Rn) / 2000) * maxH);

      ctx.fillStyle = th.blueCol;
      drawRoundedRect(ctx, infoBox.x + pad, base - hm, bw, hm, 4); ctx.fill();
      drawHaloText(ctx, `${fmtHalfUp(Rm, 0)} Ω`, infoBox.x + pad + bw / 2, base - hm - 6, th.blueCol, th.plateBg, "bold 10px monospace", "center");
      ctx.fillStyle = th.inkMain; ctx.font = "600 10.5px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Metal", infoBox.x + pad + bw / 2, base + 14);

      const x2 = infoBox.x + pad + bw + 20;
      ctx.fillStyle = th.heatCol;
      drawRoundedRect(ctx, x2, base - hn, bw, hn, 4); ctx.fill();
      drawHaloText(ctx, `${fmtHalfUp(Rn, 0)} Ω`, x2 + bw / 2, base - hn - 6, th.heatCol, th.plateBg, "bold 10px monospace", "center");
      ctx.fillStyle = th.inkMain; ctx.font = "600 10.5px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("NTC", x2 + bw / 2, base + 14);
      ctx.restore();

      // ── Wykres R(T) (logarytmiczny/znormalizowany) ──
      const pL = 54, pR = 16, pT = 26, pB = 50;
      const gx = plotBox.x + pL, gy = plotBox.y + pT;
      const gw = Math.max(110, plotBox.w - pL - pR);
      const gh = Math.max(100, plotBox.h - pT - pB);
      const Xt = (tc) => gx + (tc / 120) * gw;
      const YrLog = (rv) => {
        const lMin = Math.log10(40), lMax = Math.log10(2600);
        return gy + gh - ((Math.max(lMin, Math.min(lMax, Math.log10(rv))) - lMin) / (lMax - lMin)) * gh;
      };

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, gx, gy, gw, gh, 4);
      ctx.fill();

      ctx.strokeStyle = th.gridCol; ctx.lineWidth = 1;
      [0, 20, 40, 60, 80, 100, 120].forEach((tc) => { ctx.beginPath(); ctx.moveTo(Xt(tc), gy); ctx.lineTo(Xt(tc), gy + gh); ctx.stroke(); });
      [50, 100, 200, 500, 1000, 2000].forEach((rv) => { ctx.beginPath(); ctx.moveTo(gx, YrLog(rv)); ctx.lineTo(gx + gw, YrLog(rv)); ctx.stroke(); });

      // Krzywa metalu
      ctx.strokeStyle = th.blueCol; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let tc = 0; tc <= 120; tc += 4) {
        const x = Xt(tc), y = YrLog(rMetal(tc));
        if (tc === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Krzywa NTC
      ctx.strokeStyle = th.heatCol; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let tc = 0; tc <= 120; tc += 3) {
        const x = Xt(tc), y = YrLog(rNtc(tc));
        if (tc === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Kursor T
      const tx = Xt(state.T);
      ctx.setLineDash([3, 3]); ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(tx, gy); ctx.lineTo(tx, gy + gh); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(tx, YrLog(Rm), 5, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = th.blueCol; ctx.stroke();
      ctx.beginPath(); ctx.arc(tx, YrLog(Rn), 5, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = th.heatCol; ctx.stroke();

      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();

      ctx.fillStyle = th.inkMuted; ctx.font = "9.5px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      [50, 100, 200, 500, 1000, 2000].forEach((rv) => ctx.fillText(String(rv), gx - 6, YrLog(rv)));
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [0, 20, 40, 60, 80, 100, 120].forEach((tc) => ctx.fillText(String(tc), Xt(tc), gy + gh + 6));
      drawHaloText(ctx, "R [Ω] (log)", gx + 4, gy - 11, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "left");
      drawHaloText(ctx, "T [°C]", gx + gw / 2, gy + gh + 24, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "center", "top");
      drawHaloText(ctx, "— Metal", gx + gw - 70, gy - 11, th.blueCol, th.surfaceBg, "bold 10px sans-serif", "right");
      drawHaloText(ctx, "— NTC", gx + gw, gy - 11, th.heatCol, th.surfaceBg, "bold 10px sans-serif", "right");
      ctx.restore();
    }

    function draw() {
      const th = courseTheme();
      syncUI();
      const compact = (canvas.getBoundingClientRect().width || 620) < 540;
      const cssH = compact ? 450 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);
      if (state.pmode === "diode") drawDiode(ctx, w, h, compact, th);
      else drawNtc(ctx, w, h, compact, th);
    }

    function step(ts) {
      if (stopped) return;
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (state.viewMode === "anim" && state.playing) {
        state.clock += dt;
        if (state.pmode === "diode") draw();
      }
      rafId = requestAnimationFrame(step);
    }

    pmodeBtns.forEach((b) => b.addEventListener("click", () => { state.pmode = b.dataset.pmode; draw(); }));
    dtypeBtns.forEach((b) => b.addEventListener("click", () => { state.dtype = b.dataset.dtype; draw(); }));
    presetBtns.forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.preset === "rev") { state.dtype = "si"; state.U = -3.0; }
      else if (b.dataset.preset === "fwd") { state.dtype = "si"; state.U = 1.0; }
      else if (b.dataset.preset === "led") { state.dtype = "led"; state.U = 2.5; }
      draw();
    }));
    uIn.addEventListener("input", () => { state.U = Number(uIn.value); draw(); });
    tIn.addEventListener("input", () => { state.T = Number(tIn.value); draw(); });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        if (state.pmode === "diode") state.U = Math.max(-5, Math.min(2.5, state.U + dir * 0.2));
        else state.T = Math.max(0, Math.min(120, state.T + dir * 5));
        draw();
      }
    });

    bindModeControls(root, state, () => draw(), () => {
      state.viewMode = "anim"; state.playing = true;
      state.pmode = "diode"; state.dtype = "si"; state.U = 1.0; state.T = 20;
    });

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);
    return { stop: () => { stopped = true; cancelAnimationFrame(rafId); observer.disconnect(); }, redraw: draw };
  }

  /* ===================================================================
     7. P5 — Pomiar oporu: wpływ oporu wewnętrznego A i V
     =================================================================== */
  function mountElectricMetersSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja P5 · Metody pomiarowe w elektrotechnice</p>
            <h3 class="sim-title">Pomiar oporu <i>R</i><sub>x</sub>: wpływ oporu wewnętrznego amperomierza i woltomierza</h3>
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
        <div class="sim-presets" role="group" aria-label="Układ pomiarowy" style="margin-bottom:6px;">
          <button type="button" class="sim-preset" data-cfg="vNear" aria-pressed="true">Układ 1 (woltomierz przy R_x)</button>
          <button type="button" class="sim-preset" data-cfg="aNear" aria-pressed="false">Układ 2 (amperomierz przy R_x)</button>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Schemat układu pomiarowego z amperomierzem i woltomierzem oraz wykres błędu względnego |δ|(R_x) dla obu układów"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Opór badany <i>R</i><sub>x</sub> (skala log.) <b class="mono" data-value="Rx" aria-hidden="true"></b></span>
            <input type="range" min="0" max="1000" step="1" value="200" data-param="rxLog">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Presety oporu">
          <button type="button" class="sim-preset" data-preset="10" aria-pressed="true">Mały R_x = 10 Ω</button>
          <button type="button" class="sim-preset" data-preset="100" aria-pressed="false">Średni R_x = 100 Ω</button>
          <button type="button" class="sim-preset" data-preset="5000" aria-pressed="false">Duży R_x = 5000 Ω</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Napięcie <i>U</i><sub>zm</sub></span><strong class="mono" data-result="Uzm"></strong></div>
          <div><span>Prąd <i>I</i><sub>zm</sub></span><strong class="mono" data-result="Izm"></strong></div>
          <div><span>Wynik <i>R</i><sub>zm</sub> = <i>U</i>/<i>I</i></span><strong class="mono" data-result="Rzm"></strong></div>
          <div><span>Błąd względny <i>δ</i></span><strong class="mono" data-result="delta"></strong></div>
          <div><span>Stałe mierników</span><strong class="mono">R_A = 1 Ω, R_V = 10 kΩ</strong></div>
        </div>
        <p class="sim-hint">Próg równości błędów |<i>δ</i><sub>1</sub>| ≈ |<i>δ</i><sub>2</sub>| wypada w pobliżu <i>R</i><sub>x</sub> = √(<i>R</i><sub>A</sub>·<i>R</i><sub>V</sub>) = 100 Ω. Dla małych oporów wygrywa Układ 1, dla dużych Układ 2.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const rxIn = root.querySelector('[data-param="rxLog"]');
    const rxVal = root.querySelector('[data-value="Rx"]');
    const outU = root.querySelector('[data-result="Uzm"]');
    const outI = root.querySelector('[data-result="Izm"]');
    const outR = root.querySelector('[data-result="Rzm"]');
    const outD = root.querySelector('[data-result="delta"]');
    const cfgBtns = [...root.querySelectorAll("[data-cfg]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];

    const RA = 1.0;      // Ω
    const RV = 10000.0;  // Ω
    const U0 = 10.0;     // V

    const sliderToRx = (s) => Math.pow(10, 0.5 + 3.5 * (s / 1000));
    const rxToSlider = (rx) => Math.round(((Math.log10(rx) - 0.5) / 3.5) * 1000);

    const state = {
      viewMode: "anim",
      playing: true,
      cfg: "vNear",
      Rx: 10,
      clock: 0
    };

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function measure(Rx, cfg) {
      if (cfg === "vNear") {
        const Rp = (Rx * RV) / (Rx + RV);
        const Izm = U0 / (Rp + RA);
        const Uzm = Izm * Rp;
        const Rzm = Uzm / Izm;
        const delta = ((Rzm - Rx) / Rx) * 100;
        return { Uzm, Izm, Rzm, delta, iV: Uzm / RV, iX: Uzm / Rx };
      } else {
        const Izm = U0 / (Rx + RA);
        const Uzm = U0;
        const Rzm = Uzm / Izm;
        const delta = ((Rzm - Rx) / Rx) * 100;
        return { Uzm, Izm, Rzm, delta, uA: Izm * RA, uX: Izm * Rx };
      }
    }

    function syncUI(ph) {
      rxIn.value = String(Math.max(0, Math.min(1000, rxToSlider(state.Rx))));
      rxVal.textContent = `${state.Rx >= 100 ? fmtHalfUp(state.Rx, 0) : fmtHalfUp(state.Rx, 1)} Ω`;
      outU.textContent = `${fmtHalfUp(ph.Uzm, 3)} V`;
      outI.textContent = ph.Izm < 0.1 ? `${fmtHalfUp(ph.Izm * 1000, 2)} mA` : `${fmtHalfUp(ph.Izm, 3)} A`;
      outR.textContent = state.Rx >= 1000 ? `${fmtHalfUp(ph.Rzm, 0)} Ω` : `${fmtHalfUp(ph.Rzm, 2)} Ω`;
      outD.textContent = `${fmtSigned(ph.delta, 2)}%`;

      cfgBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cfg === state.cfg)));
      presetBtns.forEach((b) => b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.preset) - state.Rx) < 0.5)));
    }

    function draw() {
      const th = courseTheme();
      const ph = measure(state.Rx, state.cfg);
      syncUI(ph);

      const compact = (canvas.getBoundingClientRect().width || 620) < 540;
      const cssH = compact ? 470 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      const schBox = compact
        ? { x: 14, y: 12, w: w - 28, h: 190 }
        : { x: 14, y: 12, w: Math.round(w * 0.48), h: h - 24 };
      const plotBox = compact
        ? { x: 14, y: 214, w: w - 28, h: h - 226 }
        : { x: schBox.x + schBox.w + 14, y: 12, w: w - schBox.w - 42, h: h - 24 };

      // ── 1. Schemat układu ──
      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, schBox.x, schBox.y, schBox.w, schBox.h, 6);
      ctx.fill();
      ctx.fillStyle = th.inkMain; ctx.font = "600 10.5px sans-serif"; ctx.textAlign = "left";
      ctx.fillText(state.cfg === "vNear" ? "Układ 1: woltomierz przy R_x (poprawny pomiar U)" : "Układ 2: amperomierz przy R_x (poprawny pomiar I)", schBox.x + 10, schBox.y + 17);

      const lx = schBox.x + 30, rx = schBox.x + schBox.w - 30;
      const ty = schBox.y + 62, by = schBox.y + schBox.h - 32;
      const ax = lx + (rx - lx) * 0.30;
      const rxx = lx + (rx - lx) * 0.68;

      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx, by); ctx.lineTo(lx, ty); ctx.lineTo(rx, ty); ctx.lineTo(rx, by); ctx.lineTo(lx, by);
      ctx.stroke();

      // Gałąź woltomierza
      const vy = ty + 52;
      const vLeft = state.cfg === "vNear" ? ax + 24 : lx + 16;
      const vRight = rx - 14;
      ctx.strokeStyle = th.blueCol; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(vLeft, ty); ctx.lineTo(vLeft, vy); ctx.lineTo(vRight, vy); ctx.lineTo(vRight, ty);
      ctx.stroke();

      // Opornik R_x
      ctx.fillStyle = th.surfaceBg; ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.8;
      ctx.fillRect(rxx - 24, ty - 10, 48, 20);
      ctx.strokeRect(rxx - 24, ty - 10, 48, 20);
      ctx.fillStyle = th.inkMain; ctx.font = "italic bold 11px Georgia,serif"; ctx.textAlign = "center";
      ctx.fillText("Rx", rxx, ty + 4);

      // Amperomierz A
      ctx.beginPath(); ctx.arc(ax, ty, 13, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = th.heatCol; ctx.stroke();
      ctx.fillStyle = th.heatCol; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText("A", ax, ty + 4);

      // Woltomierz V
      const vx = (vLeft + vRight) / 2;
      ctx.beginPath(); ctx.arc(vx, vy, 13, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = th.blueCol; ctx.stroke();
      ctx.fillStyle = th.blueCol; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText("V", vx, vy + 4);

      // Źródło U_0
      ctx.fillStyle = th.plateBg; ctx.fillRect((lx + rx) / 2 - 30, by - 9, 60, 18);
      ctx.fillStyle = th.goldCol; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText("U₀ = 10 V", (lx + rx) / 2, by + 4);

      // Animowane strzałki rozpływu prądu
      const pulse = (state.clock * 1.4) % 1;
      const sx = lx + 12 + pulse * ((rx - lx) - 24);
      ctx.beginPath(); ctx.arc(sx, ty, 3, 0, Math.PI * 2);
      ctx.fillStyle = th.heatCol; ctx.fill();

      // Notatka o źródle błędu
      ctx.fillStyle = state.cfg === "vNear" ? th.blueCol : th.heatCol;
      ctx.font = "9.5px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(
        state.cfg === "vNear" ? "A mierzy prąd I_x + I_V (błąd rośnie z R_x)" : "V mierzy napięcie U_x + U_A (błąd maleje z R_x)",
        (lx + rx) / 2,
        schBox.y + schBox.h - 10
      );
      ctx.restore();

      // ── 2. Wykres błędu |δ|(R_x) w skali log-log ──
      const pL = 50, pR = 16, pT = 26, pB = 50;
      const gx = plotBox.x + pL, gy = plotBox.y + pT;
      const gw = Math.max(110, plotBox.w - pL - pR);
      const gh = Math.max(100, plotBox.h - pT - pB);
      const xMinL = 0, xMaxL = 5;   // 1 Ω .. 100 kΩ
      const yMinL = -2, yMaxL = 2;  // 0.01% .. 100%
      const Xr = (rxVal) => gx + ((Math.log10(rxVal) - xMinL) / (xMaxL - xMinL)) * gw;
      const Yd = (dPct) => {
        const lv = Math.max(yMinL, Math.min(yMaxL, Math.log10(Math.max(0.01, Math.abs(dPct)))));
        return gy + gh - ((lv - yMinL) / (yMaxL - yMinL)) * gh;
      };

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, gx, gy, gw, gh, 4);
      ctx.fill();

      ctx.strokeStyle = th.gridCol; ctx.lineWidth = 1;
      [1, 10, 100, 1000, 10000, 100000].forEach((r) => { ctx.beginPath(); ctx.moveTo(Xr(r), gy); ctx.lineTo(Xr(r), gy + gh); ctx.stroke(); });
      [0.01, 0.1, 1, 10, 100].forEach((d) => { ctx.beginPath(); ctx.moveTo(gx, Yd(d)); ctx.lineTo(gx + gw, Yd(d)); ctx.stroke(); });

      // Dwie krzywe błędu
      [["vNear", th.blueCol], ["aNear", th.heatCol]].forEach(([key, col]) => {
        const active = key === state.cfg;
        ctx.strokeStyle = col; ctx.lineWidth = active ? 2.8 : 1.5;
        if (!active) ctx.setLineDash([4, 3]);
        ctx.beginPath();
        for (let k = 0; k <= 80; k++) {
          const rxk = Math.pow(10, xMinL + ((xMaxL - xMinL) * k) / 80);
          const dk = Math.abs(measure(rxk, key).delta);
          if (k === 0) ctx.moveTo(Xr(rxk), Yd(dk)); else ctx.lineTo(Xr(rxk), Yd(dk));
        }
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Przecięcie R_x = 100 Ω
      const crossX = Xr(100);
      ctx.setLineDash([2, 3]); ctx.strokeStyle = th.goldCol; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(crossX, gy); ctx.lineTo(crossX, gy + gh); ctx.stroke();
      ctx.setLineDash([]);

      // Punkt bieżący
      const mx = Xr(state.Rx), my = Yd(ph.delta);
      ctx.beginPath(); ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = state.cfg === "vNear" ? th.blueCol : th.heatCol; ctx.stroke();

      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();

      ctx.fillStyle = th.inkMuted; ctx.font = "9.5px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      [["0,01", 0.01], ["0,1", 0.1], ["1", 1], ["10", 10], ["100", 100]].forEach(([lbl, v]) => ctx.fillText(lbl, gx - 5, Yd(v)));
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [["1", 1], ["10", 10], ["100", 100], ["1k", 1000], ["10k", 10000], ["100k", 100000]].forEach(([lbl, v]) => ctx.fillText(lbl, Xr(v), gy + gh + 6));
      drawHaloText(ctx, "|δ| [%] (log)", gx + 4, gy - 11, th.inkMain, th.surfaceBg, "italic 10.5px Georgia,serif", "left");
      drawHaloText(ctx, "R_x [Ω] (log)", gx + gw / 2, gy + gh + 24, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "center", "top");
      drawHaloText(ctx, "— Układ 1", gx + gw - 74, gy - 11, th.blueCol, th.surfaceBg, "bold 10px sans-serif", "right");
      drawHaloText(ctx, "— Układ 2", gx + gw, gy - 11, th.heatCol, th.surfaceBg, "bold 10px sans-serif", "right");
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

    cfgBtns.forEach((b) => b.addEventListener("click", () => { state.cfg = b.dataset.cfg; draw(); }));
    presetBtns.forEach((b) => b.addEventListener("click", () => { state.Rx = Number(b.dataset.preset); draw(); }));
    rxIn.addEventListener("input", () => { state.Rx = sliderToRx(Number(rxIn.value)); draw(); });

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const cur = rxToSlider(state.Rx);
        state.Rx = sliderToRx(Math.max(0, Math.min(1000, cur + (e.key === "ArrowRight" ? 25 : -25))));
        draw();
      }
    });

    bindModeControls(root, state, () => draw(), () => {
      state.viewMode = "anim"; state.playing = true;
      state.cfg = "vNear"; state.Rx = 10;
    });

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);
    return { stop: () => { stopped = true; cancelAnimationFrame(rafId); observer.disconnect(); }, redraw: draw };
  }

  /* ===================================================================
     8. FJ05 — Promieniowanie jonizujące (α, β⁻, γ): przenikliwość i osłabianie
     =================================================================== */
  function mountRadiationShieldingSim(root) {
    root.innerHTML = `
      <article class="sim-card sim-ciechanowski">
        <div class="sim-head">
          <div>
            <p class="sim-kicker">Symulacja FJ05 · Fizyka jądrowa i ochrona radiologiczna</p>
            <h3 class="sim-title">Promieniowanie jonizujące (<i>α</i>, <i>β</i><sup>−</sup>, <i>γ</i>): przenikliwość i prawo osłabiania</h3>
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
        <div class="sim-presets" role="group" aria-label="Rodzaj promieniowania" style="margin-bottom:6px;">
          <button type="button" class="sim-preset" data-rad="alpha" aria-pressed="false">α (cząstki He)</button>
          <button type="button" class="sim-preset" data-rad="beta" aria-pressed="false">β⁻ (elektrony)</button>
          <button type="button" class="sim-preset" data-rad="gamma" aria-pressed="true">γ (fotony)</button>
        </div>
        <div class="sim-presets" role="group" aria-label="Materiał osłony" style="margin-bottom:8px;">
          <button type="button" class="sim-preset" data-mat="paper" aria-pressed="false">Papier</button>
          <button type="button" class="sim-preset" data-mat="al" aria-pressed="false">Aluminium (Al)</button>
          <button type="button" class="sim-preset" data-mat="pb" aria-pressed="true">Ołów (Pb)</button>
          <button type="button" class="sim-preset" data-mat="concrete" aria-pressed="false">Beton</button>
        </div>
        <div class="sim-pane">
          <canvas class="sim-canvas" role="img" tabindex="0" aria-label="Źródło promieniowania emitujące cząstki lub fotony przez przegrodę ochronną do licznika Geigera-Müllera oraz wykres osłabiania I(d)/I₀"></canvas>
        </div>
        <div class="sim-controls">
          <label class="sim-range-wrap">
            <span>Grubość osłony <i>d</i> <b class="mono" data-value="d" aria-hidden="true"></b></span>
            <input type="range" min="0" max="60" step="1" value="12" data-param="d">
          </label>
        </div>
        <div class="sim-presets" role="group" aria-label="Presety osłon">
          <button type="button" class="sim-preset" data-preset="aPaper">α + papier</button>
          <button type="button" class="sim-preset" data-preset="bAl">β⁻ + 5 mm Al</button>
          <button type="button" class="sim-preset" data-preset="gPb12">γ + 12 mm Pb</button>
          <button type="button" class="sim-preset" data-preset="gPb24">γ + 24 mm Pb</button>
        </div>
        <div class="sim-telemetry">
          <div><span>Transmisja <i>I</i>/<i>I</i><sub>0</sub></span><strong class="mono" data-result="pct"></strong></div>
          <div><span>Pochłonięte</span><strong class="mono" data-result="abs"></strong></div>
          <div><span>Warstwa połówkowa <i>d</i><sub>1/2</sub></span><strong class="mono" data-result="hvl"></strong></div>
          <div><span>Materiał</span><strong class="mono" data-result="mat"></strong></div>
          <div><span>Ocena ochrony</span><strong class="mono" data-result="note"></strong></div>
        </div>
        <p class="sim-hint">Dla promieniowania <i>γ</i> natężenie maleje wykładniczo: <i>I</i>(<i>d</i>)/<i>I</i><sub>0</sub> = 2<sup>−<i>d</i>/<i>d</i><sub>1/2</sub></sup>. Każda kolejna warstwa połówkowa (12 mm Pb) zmniejsza natężenie dokładnie o połowę.</p>
      </article>`;

    const canvas = root.querySelector("canvas");
    const dIn = root.querySelector('[data-param="d"]');
    const dVal = root.querySelector('[data-value="d"]');
    const outPct = root.querySelector('[data-result="pct"]');
    const outAbs = root.querySelector('[data-result="abs"]');
    const outHvl = root.querySelector('[data-result="hvl"]');
    const outMat = root.querySelector('[data-result="mat"]');
    const outNote = root.querySelector('[data-result="note"]');
    const radBtns = [...root.querySelectorAll("[data-rad]")];
    const matBtns = [...root.querySelectorAll("[data-mat]")];
    const presetBtns = [...root.querySelectorAll("[data-preset]")];

    const MATS = {
      paper: { label: "Papier", hvlGamma: 500, col: "#E5D8BF" },
      al: { label: "Aluminium (Al)", hvlGamma: 48, col: "#94A3B8" },
      pb: { label: "Ołów (Pb)", hvlGamma: 12, col: "#475569" },
      concrete: { label: "Beton", hvlGamma: 60, col: "#9CA3AF" }
    };

    const state = {
      viewMode: "anim",
      playing: true,
      rad: "gamma",
      mat: "pb",
      d: 12,
      clock: 0
    };

    // Pula cząstek/fotonów
    const beams = Array.from({ length: 14 }, (_, i) => ({
      offset: (i / 14),
      yOff: ((i * 37) % 100) / 100 - 0.5,
      passSeed: (i * 0.6180339) % 1
    }));

    let rafId = 0;
    let lastTs = null;
    let stopped = false;

    function transmission(rad, mat, d) {
      if (d <= 0) return 1.0;
      if (rad === "alpha") return 0.0; // zatrzymane przez każdą osłonę >= 1 mm
      if (rad === "beta") {
        if (mat === "pb") return 0.0;
        if (mat === "al") return d >= 5 ? 0.0 : Math.pow(1 - d / 5, 1.4);
        if (mat === "paper") return d >= 12 ? 0.0 : Math.pow(1 - d / 12, 1.2);
        return d >= 15 ? 0.0 : Math.pow(1 - d / 15, 1.3);
      }
      const hvl = MATS[mat].hvlGamma;
      return Math.pow(2, -d / hvl);
    }

    function syncUI(tr) {
      dIn.value = String(state.d);
      dVal.textContent = `${state.d} mm`;
      const pct = tr * 100;
      outPct.textContent = `${fmtHalfUp(pct, 1)}%`;
      outAbs.textContent = `${fmtHalfUp(100 - pct, 1)}%`;
      outHvl.textContent = state.rad === "gamma" ? `${MATS[state.mat].hvlGamma} mm` : "— (zasięg skończony)";
      outMat.textContent = MATS[state.mat].label;
      outNote.textContent = pct < 0.05 ? "całkowicie zatrzymane" : (pct <= 25.1 ? "silne osłabienie" : (pct <= 50.1 ? "≥ 1 warstwa połówkowa" : "słabe osłabienie"));

      radBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.rad === state.rad)));
      matBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mat === state.mat)));
    }

    function draw() {
      const th = courseTheme();
      const tr = transmission(state.rad, state.mat, state.d);
      syncUI(tr);

      const compact = (canvas.getBoundingClientRect().width || 620) < 540;
      const cssH = compact ? 470 : 300;
      const fc = fitCanvas(canvas, cssH);
      if (!fc) return;
      const { ctx, w, h } = fc;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = th.surfaceBg;
      ctx.fillRect(0, 0, w, h);

      const appBox = compact
        ? { x: 14, y: 12, w: w - 28, h: 190 }
        : { x: 14, y: 12, w: Math.round(w * 0.50), h: h - 24 };
      const plotBox = compact
        ? { x: 14, y: 214, w: w - 28, h: h - 226 }
        : { x: appBox.x + appBox.w + 14, y: 12, w: w - appBox.w - 42, h: h - 24 };

      // ── 1. Aparatura: źródło → osłona → licznik GM ──
      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, appBox.x, appBox.y, appBox.w, appBox.h, 6);
      ctx.fill();

      const cy = appBox.y + appBox.h / 2 + 8;
      const srcX = appBox.x + 26;
      const detX = appBox.x + appBox.w - 58;
      const shieldCx = (srcX + 34 + detX) / 2;
      const shieldW = state.d === 0 ? 0 : Math.max(8, Math.min(68, 6 + state.d * 1.0));
      const shieldLeft = shieldCx - shieldW / 2;
      const shieldH = Math.min(126, appBox.h - 62);

      // Kolimator źródła
      ctx.fillStyle = th.isDark ? "#334155" : "#475569";
      drawRoundedRect(ctx, srcX, cy - 28, 34, 56, 4); ctx.fill();
      ctx.fillStyle = th.goldCol;
      ctx.beginPath(); ctx.arc(srcX + 20, cy, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = th.inkMuted; ctx.font = "9.5px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Źródło", srcX + 17, cy + 40);

      // Przegroda ochronna
      if (state.d > 0) {
        ctx.fillStyle = MATS[state.mat].col;
        ctx.fillRect(shieldLeft, cy - shieldH / 2, shieldW, shieldH);
        ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.4;
        ctx.strokeRect(shieldLeft, cy - shieldH / 2, shieldW, shieldH);
        drawHaloText(ctx, `${state.d} mm`, shieldCx, cy - shieldH / 2 - 7, th.inkMain, th.plateBg, "bold 9.5px monospace", "center");
      }

      // Licznik Geigera-Müllera
      ctx.fillStyle = th.isDark ? "#1E293B" : "#334155";
      drawRoundedRect(ctx, detX, cy - 32, 42, 64, 6); ctx.fill();
      ctx.strokeStyle = tr > 0.01 ? th.greenCol : th.inkSubtle; ctx.lineWidth = 2;
      ctx.strokeRect(detX, cy - 32, 42, 64);
      ctx.fillStyle = "#F8FAFC"; ctx.font = "bold 9.5px monospace"; ctx.textAlign = "center";
      ctx.fillText("GM", detX + 21, cy - 6);
      ctx.fillStyle = tr > 0.01 ? "#4CC38A" : "#94A3B8";
      ctx.fillText(`${fmtHalfUp(tr * 100, 0)}%`, detX + 21, cy + 12);

      // Wiązki / cząstki
      const beamCol = state.rad === "alpha" ? th.heatCol : (state.rad === "beta" ? th.blueCol : th.goldCol);
      beams.forEach((b) => {
        const prog = (b.offset + state.clock * (state.rad === "alpha" ? 0.35 : state.rad === "beta" ? 0.55 : 0.72)) % 1;
        const passes = b.passSeed < tr;
        const xStart = srcX + 34;
        const xStop = passes ? detX : Math.min(detX, shieldLeft + Math.max(2, shieldW * 0.25));
        const px = xStart + prog * (detX - xStart);
        if (!passes && px > xStop) return;
        const py = cy + b.yOff * 42;

        if (state.rad === "alpha") {
          ctx.beginPath(); ctx.arc(px, py, 4.6, 0, Math.PI * 2);
          ctx.fillStyle = beamCol; ctx.fill();
        } else if (state.rad === "beta") {
          ctx.beginPath(); ctx.arc(px, py, 2.7, 0, Math.PI * 2);
          ctx.fillStyle = beamCol; ctx.fill();
        } else {
          ctx.strokeStyle = beamCol; ctx.lineWidth = 2;
          ctx.beginPath();
          for (let dx = -9; dx <= 9; dx += 2) {
            const yy = py + Math.sin((px + dx) * 0.32) * 3.8;
            if (dx === -9) ctx.moveTo(px + dx, yy); else ctx.lineTo(px + dx, yy);
          }
          ctx.stroke();
        }
      });

      ctx.fillStyle = th.inkMuted; ctx.font = "600 10.5px sans-serif"; ctx.textAlign = "left";
      ctx.fillText(`Wiązka ${state.rad === "alpha" ? "α" : state.rad === "beta" ? "β⁻" : "γ"} · osłona: ${MATS[state.mat].label}`, appBox.x + 10, appBox.y + 17);
      ctx.restore();

      // ── 2. Wykres osłabiania I(d)/I₀ [%] ──
      const pL = 48, pR = 16, pT = 26, pB = 50;
      const gx = plotBox.x + pL, gy = plotBox.y + pT;
      const gw = Math.max(110, plotBox.w - pL - pR);
      const gh = Math.max(100, plotBox.h - pT - pB);
      const Xd = (dd) => gx + (dd / 60) * gw;
      const Yp = (pct) => gy + gh - (Math.max(0, Math.min(100, pct)) / 100) * gh;

      ctx.save();
      ctx.fillStyle = th.plateBg;
      drawRoundedRect(ctx, gx, gy, gw, gh, 4);
      ctx.fill();

      ctx.strokeStyle = th.gridCol; ctx.lineWidth = 1;
      [0, 12, 24, 36, 48, 60].forEach((dd) => { ctx.beginPath(); ctx.moveTo(Xd(dd), gy); ctx.lineTo(Xd(dd), gy + gh); ctx.stroke(); });
      [0, 25, 50, 75, 100].forEach((pp) => { ctx.beginPath(); ctx.moveTo(gx, Yp(pp)); ctx.lineTo(gx + gw, Yp(pp)); ctx.stroke(); });

      // Poziom 50% dla γ
      if (state.rad === "gamma") {
        ctx.setLineDash([3, 3]); ctx.strokeStyle = th.inkSubtle; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(gx, Yp(50)); ctx.lineTo(gx + gw, Yp(50)); ctx.stroke();
        ctx.setLineDash([]);
      }

      // Krzywa I(d)/I₀
      ctx.strokeStyle = beamCol; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let dd = 0; dd <= 60; dd += 1) {
        const pct = transmission(state.rad, state.mat, dd) * 100;
        if (dd === 0) ctx.moveTo(Xd(dd), Yp(pct)); else ctx.lineTo(Xd(dd), Yp(pct));
      }
      ctx.stroke();

      // Punkt bieżący
      const mx = Xd(state.d), my = Yp(tr * 100);
      ctx.beginPath(); ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = th.surfaceBg; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = beamCol; ctx.stroke();

      ctx.strokeStyle = th.inkMain; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();

      ctx.fillStyle = th.inkMuted; ctx.font = "10px monospace";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      [0, 25, 50, 75, 100].forEach((pp) => ctx.fillText(`${pp}%`, gx - 6, Yp(pp)));
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [0, 12, 24, 36, 48, 60].forEach((dd) => ctx.fillText(String(dd), Xd(dd), gy + gh + 6));
      drawHaloText(ctx, "I/I₀ [%]", gx + 4, gy - 11, th.inkMain, th.surfaceBg, "italic 11px Georgia,serif", "left");
      drawHaloText(ctx, "d [mm]", gx + gw / 2, gy + gh + 24, th.inkMain, th.surfaceBg, "italic 11.5px Georgia,serif", "center", "top");
      drawHaloText(ctx, `${fmtHalfUp(tr * 100, 1)}%`, gx + gw, gy - 11, beamCol, th.surfaceBg, "bold 10.5px monospace", "right");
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

    radBtns.forEach((b) => b.addEventListener("click", () => { state.rad = b.dataset.rad; draw(); }));
    matBtns.forEach((b) => b.addEventListener("click", () => { state.mat = b.dataset.mat; draw(); }));
    dIn.addEventListener("input", () => { state.d = Number(dIn.value); draw(); });

    const PRESETS = {
      aPaper: { rad: "alpha", mat: "paper", d: 1 },
      bAl: { rad: "beta", mat: "al", d: 5 },
      gPb12: { rad: "gamma", mat: "pb", d: 12 },
      gPb24: { rad: "gamma", mat: "pb", d: 24 }
    };
    presetBtns.forEach((b) => b.addEventListener("click", () => {
      const pr = PRESETS[b.dataset.preset];
      if (!pr) return;
      state.rad = pr.rad; state.mat = pr.mat; state.d = pr.d;
      draw();
    }));

    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        state.d = Math.max(0, Math.min(60, state.d + (e.key === "ArrowRight" ? 1 : -1)));
        draw();
      }
    });

    bindModeControls(root, state, () => draw(), () => {
      state.viewMode = "anim"; state.playing = true;
      state.rad = "gamma"; state.mat = "pb"; state.d = 12;
    });

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    rafId = requestAnimationFrame(step);
    return { stop: () => { stopped = true; cancelAnimationFrame(rafId); observer.disconnect(); }, redraw: draw };
  }

  window.FizCourseSims5 = {
    mountMotionGraphsSim,
    mountRotationalKinematicsSim,
    mountHubbleExpansionSim,
    mountHarmonicForceSim,
    mountCapacitorInductionSim,
    mountDiodeSemiconductorSim,
    mountElectricMetersSim,
    mountRadiationShieldingSim
  };
})();
