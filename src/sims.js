/* =====================================================================
   fizLOGOS — Interaktywne symulacje Canvas (100% offline, bez zależności)
   Reagują na motyw (Monografia / Laboratorium / Antracyt) i tryb egzaminu.
   ===================================================================== */

const SIM_CLEANUP = { fn: null, redraw: null };

function cleanupSimLab() {
  if (SIM_CLEANUP.fn) {
    SIM_CLEANUP.fn();
    SIM_CLEANUP.fn = null;
  }
  SIM_CLEANUP.redraw = null;
}

function redrawSimLab() {
  if (SIM_CLEANUP.redraw) SIM_CLEANUP.redraw();
}

function simPalette() {
  const cs = getComputedStyle(document.documentElement);
  const g = (name, fb) => cs.getPropertyValue(name).trim() || fb;
  return {
    bg: g("--bg", "#F6F3EC"),
    surface: g("--surface", "#FCFBF8"),
    plate: g("--plate", "#EFEAE0"),
    ink: g("--ink", "#171614"),
    muted: g("--muted", "#5A554C"),
    subtle: g("--subtle", "#857E72"),
    border: g("--border", "#DDD6C9"),
    borderStrong: g("--border-strong", "#C4BBB0"),
    heat: g("--accent-heat", "#B83B24"),
    heatSoft: g("--accent-heat-soft", "rgba(184,59,36,0.12)"),
    cke: g("--accent-cke", "#1B4D6E"),
    ckeSoft: g("--accent-cke-soft", "rgba(27,77,110,0.12)"),
    own: g("--accent-own", "#235C46"),
    ownSoft: g("--accent-own-soft", "rgba(35,92,70,0.12)"),
    work: g("--accent-work", "#9A671F"),
    gridFine: g("--grid-fine", "rgba(23,22,20,0.06)")
  };
}

function fitCanvas(canvas, cssHeight) {
  if (cssHeight) {
    const target = `${cssHeight}px`;
    if (canvas.style.height !== target) canvas.style.height = target;
  }
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return null;
  const targetH = cssHeight || rect.height || 220;
  const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);
  const w = Math.round(rect.width * dpr);
  const h = Math.round(targetH * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(w / rect.width, 0, 0, h / targetH, 0, 0);
  return { ctx, w: rect.width, h: targetH };
}

function drawArrow(ctx, x1, y1, x2, y2, color, lw = 2.2, dash = null) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const ux = dx / len, uy = dy / len;
  const hl = Math.min(9, len * 0.38);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - ux * hl * 0.65, y2 - uy * hl * 0.65);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * hl - uy * hl * 0.42, y2 - uy * hl + ux * hl * 0.42);
  ctx.lineTo(x2 - ux * hl + uy * hl * 0.42, y2 - uy * hl - ux * hl * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGrid(ctx, x0, y0, w, h, cols, rows, p) {
  ctx.save();
  ctx.strokeStyle = p.gridFine;
  ctx.lineWidth = 1;
  for (let i = 0; i <= cols; i++) {
    const x = x0 + (w * i) / cols;
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); ctx.stroke();
  }
  for (let j = 0; j <= rows; j++) {
    const y = y0 + (h * j) / rows;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke();
  }
  ctx.strokeStyle = p.border;
  ctx.strokeRect(x0, y0, w, h);
  ctx.restore();
}

const fmtPl = (v, d = 1) => Number(v).toFixed(d).replace(".", ",");

function attachViewModeSwitch(root, opts = {}) {
  const head = root.querySelector(".sim-head");
  const seg = head && head.querySelector(".sim-seg");
  const actions = document.createElement("div");
  actions.className = "sim-head-actions";
  const sw = document.createElement("div");
  sw.className = "sim-mode-switch";
  sw.setAttribute("role", "group");
  sw.setAttribute("aria-label", "Tryb wizualizacji");
  sw.innerHTML = `<button type="button" data-view="anim" aria-pressed="true">Animacja</button><button type="button" data-view="static" aria-pressed="false">Statyczna</button>`;
  if (head) {
    if (seg) head.replaceChild(actions, seg);
    else head.appendChild(actions);
    actions.appendChild(sw);
    if (seg) actions.appendChild(seg);
  }
  let viewMode = "anim";
  const btns = [...sw.querySelectorAll("[data-view]")];
  sw.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-view]");
    if (!btn || btn.dataset.view === viewMode) return;
    viewMode = btn.dataset.view;
    btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === viewMode)));
    if (opts.playBtn) opts.playBtn.disabled = viewMode === "static";
    if (opts.onMode) opts.onMode(viewMode);
  });
  return { isStatic: () => viewMode === "static" };
}

/* =====================================================================
   1. TERMODYNAMIKA · TEMAT 1: Krzywa T(t) + Komora cząsteczek
   ===================================================================== */
function mountMeltingSim(root) {
  root.innerHTML = `
    <article class="sim-card">
      <div class="sim-head">
        <div>
          <p class="sim-kicker">Symulacja 1.1 · Eksperyment i model mikroskopowy</p>
          <h3 class="sim-title">Krzywa ogrzewania <i>T</i>(<i>t</i>) oraz zrywanie wiązań podczas topnienia</h3>
        </div>
        <div class="sim-seg" role="group" aria-label="Etap ogrzewania">
          <button type="button" data-st="AB" aria-pressed="false">AB · Ciało stałe</button>
          <button type="button" data-st="BC" aria-pressed="true">BC · Topnienie</button>
          <button type="button" data-st="CD" aria-pressed="false">CD · Ciecz</button>
        </div>
      </div>
      <div class="sim-grid">
        <div class="sim-pane">
          <div class="sim-pane-head"><strong>Wykres <i>T</i>(<i>t</i>)</strong><span class="mono" data-el="stage">Odcinek BC · 60–260 s</span></div>
          <canvas class="sim-canvas" data-el="plot" aria-label="Interaktywny wykres zależności temperatury od czasu"></canvas>
        </div>
        <div class="sim-pane">
          <div class="sim-pane-head"><strong>Stan mikroskopowy</strong><span class="mono" data-el="pct">50% stopione</span></div>
          <canvas class="sim-canvas" data-el="chamber" aria-label="Animacja ruchu cząsteczek w ciele stałym i cieczy"></canvas>
        </div>
      </div>
      <div class="sim-controls">
        <button type="button" class="quiet sim-play" data-el="play">Pauza</button>
        <label class="sim-range-wrap">
          <span class="mono" data-el="tread">t = 160 s</span>
          <input type="range" min="0" max="340" value="160" step="1" data-el="slider">
        </label>
        <span class="sim-hint">Przesuń suwak lub kliknij na wykres</span>
      </div>
      <div class="sim-telemetry">
        <div><span>Czas <i>t</i></span><strong class="mono" data-el="vt">160 s</strong></div>
        <div><span>Temperatura <i>T</i></span><strong class="mono" data-el="vT">30,0 °C</strong></div>
        <div><span>Ciepło <i>Q</i><sub>pob</sub> (40 W)</span><strong class="mono" data-el="vQ">6,40 kJ</strong></div>
        <div><span>Udział cieczy</span><strong class="mono" data-el="vL">50 %</strong></div>
        <div><span>Bilans etapu</span><strong data-el="veq"><i>Q</i> = <i>mL</i></strong></div>
      </div>
    </article>`;

  const q = sel => root.querySelector(`[data-el="${sel}"]`);
  const plotC = q("plot"), chC = q("chamber"), slider = q("slider"), playBtn = q("play");
  const stBtns = [...root.querySelectorAll("[data-st]")];
  let t = 160, playing = true, clock = 0, raf = 0;

  const cols = 6, rows = 4;
  const parts = Array.from({ length: cols * rows }, (_, idx) => {
    const r = Math.floor(idx / cols), c = idx % cols;
    return { hx: (c + 0.5) / cols, hy: (r + 0.5) / rows, seed: idx * 1.43, order: ((r * 7 + c * 11) % 24) / 24 };
  });

  const evalState = time => {
    if (time <= 60) return { stage: "AB", temp: 20 + (10 * time) / 60, liq: 0 };
    if (time <= 260) return { stage: "BC", temp: 30, liq: (time - 60) / 200 };
    return { stage: "CD", temp: 30 + (10 * (time - 260)) / 80, liq: 1 };
  };

  function draw() {
    const p = simPalette();
    const st = evalState(t);

    // UI readouts
    stBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.st === st.stage)));
    q("stage").textContent = st.stage === "AB" ? "Odcinek AB · 0–60 s" : st.stage === "BC" ? "Odcinek BC · 60–260 s" : "Odcinek CD · 260–340 s";
    q("pct").textContent = `${Math.round(st.liq * 100)}% stopione`;
    q("tread").textContent = `t = ${Math.round(t)} s`;
    q("vt").textContent = `${Math.round(t)} s`;
    q("vT").textContent = `${fmtPl(st.temp, 1)} °C`;
    q("vQ").textContent = `${fmtPl((40 * t) / 1000, 2)} kJ`;
    q("vL").textContent = `${Math.round(st.liq * 100)} %`;
    q("veq").innerHTML = st.stage === "AB" ? "<i>Q</i> = <i>mc</i><sub>s</sub>Δ<i>T</i>" : st.stage === "BC" ? "<i>Q</i> = <i>mL</i>" : "<i>Q</i> = <i>mc</i><sub>c</sub>Δ<i>T</i>";

    // Plot T(t)
    const fp = fitCanvas(plotC, 210);
    if (fp) {
      const { ctx, w, h } = fp;
      const x0 = 44, y0 = 16, pw = w - 58, ph = h - 42;
      const X = tm => x0 + (tm / 360) * pw;
      const Y = tmp => y0 + ph - ((tmp - 15) / 30) * ph;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = p.surface; ctx.fillRect(0, 0, w, h);
      drawGrid(ctx, x0, y0, pw, ph, 9, 6, p);

      // Stage highlight band
      const [b0, b1, bCol] = st.stage === "AB" ? [0, 60, p.heatSoft] : st.stage === "BC" ? [60, 260, p.ckeSoft] : [260, 340, p.heatSoft];
      ctx.fillStyle = bCol;
      ctx.fillRect(X(b0), y0, X(b1) - X(b0), ph);

      // Axes
      ctx.strokeStyle = p.ink; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + ph); ctx.lineTo(x0 + pw + 8, y0 + ph); ctx.stroke();

      // Curve
      ctx.strokeStyle = p.subtle; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(20)); ctx.lineTo(X(60), Y(30)); ctx.lineTo(X(260), Y(30)); ctx.lineTo(X(340), Y(40));
      ctx.stroke();

      // Active segment
      const segs = { AB: [[0, 20], [60, 30], p.heat], BC: [[60, 30], [260, 30], p.cke], CD: [[260, 30], [340, 40], p.heat] };
      const [s0, s1, sCol] = segs[st.stage];
      ctx.strokeStyle = sCol; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(X(s0[0]), Y(s0[1])); ctx.lineTo(X(s1[0]), Y(s1[1])); ctx.stroke();

      // Labels
      ctx.fillStyle = p.muted; ctx.font = "12px sans-serif";
      ctx.textAlign = "right";
      [15, 20, 30, 40].forEach(T => ctx.fillText(String(T), x0 - 6, Y(T) + 4));
      ctx.textAlign = "center";
      [0, 60, 260, 340].forEach(tm => ctx.fillText(String(tm), X(tm), y0 + ph + 16));
      ctx.fillStyle = p.ink; ctx.font = "italic 13px Georgia,serif";
      ctx.textAlign = "left";
      ctx.fillText("T, °C", 8, y0 + 10);
      ctx.textAlign = "right";
      ctx.fillText("t, s", x0 + pw + 6, y0 + ph - 7);
      ctx.textAlign = "center";
      [["A", 0, 20, 10, 14], ["B", 60, 30, -4, -10], ["C", 260, 30, 2, -10], ["D", 340, 40, -10, -8]].forEach(([lb, tm, tp, dx, dy]) => {
        ctx.fillText(lb, X(tm) + dx, Y(tp) + dy);
      });

      // Moving point + projections
      const mx = X(t), my = Y(st.temp);
      ctx.save();
      ctx.strokeStyle = p.heat; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, y0 + ph); ctx.moveTo(x0, my); ctx.lineTo(mx, my); ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fillStyle = p.surface; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = p.heat; ctx.stroke();
    }

    // Microscopic chamber
    const fc = fitCanvas(chC, 210);
    if (fc) {
      const { ctx, w, h } = fc;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = p.surface; ctx.fillRect(0, 0, w, h);
      const padX = 24, padY = 20, bw = w - 2 * padX, bh = h - 2 * padY;
      ctx.strokeStyle = p.border; ctx.strokeRect(padX - 10, padY - 10, bw + 20, bh + 20);
      const amp = 1.7 + ((st.temp - 20) / 20) * 3.4;

      const pts = parts.map(pt => {
        const liq = st.liq > pt.order;
        let px, py;
        if (!liq) {
          px = padX + pt.hx * bw + Math.sin(clock * 0.16 + pt.seed) * amp;
          py = padY + pt.hy * bh + Math.cos(clock * 0.19 + pt.seed * 1.6) * amp;
        } else {
          const drift = 12 * (1 + (st.temp - 30) / 14);
          px = Math.max(padX, Math.min(w - padX, padX + pt.hx * bw + Math.sin(clock * 0.046 + pt.seed * 2.1) * drift));
          py = Math.max(padY, Math.min(h - padY, padY + pt.hy * bh + Math.cos(clock * 0.054 + pt.seed * 1.4) * drift));
        }
        return { px, py, liq };
      });

      ctx.strokeStyle = p.borderStrong; ctx.lineWidth = 1.2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c, a = pts[i];
          if (a.liq) continue;
          if (c + 1 < cols && !pts[i + 1].liq) { ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(pts[i + 1].px, pts[i + 1].py); ctx.stroke(); }
          if (r + 1 < rows && !pts[i + cols].liq) { ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(pts[i + cols].px, pts[i + cols].py); ctx.stroke(); }
        }
      }
      pts.forEach(pt => {
        ctx.beginPath(); ctx.arc(pt.px, pt.py, 5, 0, Math.PI * 2);
        ctx.fillStyle = pt.liq ? p.heat : p.cke;
        ctx.fill();
      });
    }
  }

  const view = attachViewModeSwitch(root, {
    playBtn,
    onMode: (modeName) => {
      if (modeName === "static") { playing = false; playBtn.textContent = "Odtwórz"; }
      else { playing = true; playBtn.textContent = "Pauza"; }
      draw();
    }
  });

  function loop() {
    if (!view.isStatic()) {
      clock += 1;
      if (playing) {
        t = t >= 340 ? 0 : t + 0.65;
        slider.value = String(Math.round(t));
      }
      draw();
    }
    raf = requestAnimationFrame(loop);
  }

  slider.addEventListener("input", () => { playing = false; playBtn.textContent = "Odtwórz"; t = Number(slider.value); draw(); });
  playBtn.addEventListener("click", () => { playing = !playing; playBtn.textContent = playing ? "Pauza" : "Odtwórz"; draw(); });
  stBtns.forEach(b => b.addEventListener("click", () => {
    playing = false; playBtn.textContent = "Odtwórz";
    t = b.dataset.st === "AB" ? 30 : b.dataset.st === "BC" ? 160 : 300;
    slider.value = String(t);
    draw();
  }));
  plotC.addEventListener("click", e => {
    const r = plotC.getBoundingClientRect(), pw = r.width - 58;
    const x = e.clientX - r.left - 44;
    t = Math.max(0, Math.min(340, Math.round((x / pw) * 360)));
    playing = false; playBtn.textContent = "Odtwórz"; slider.value = String(t);
    draw();
  });

  draw();
  raf = requestAnimationFrame(loop);
  return { stop: () => cancelAnimationFrame(raf), redraw: draw };
}

/* =====================================================================
   2. TERMODYNAMIKA · TEMAT 2: Tłok z gazem i wykres p(V)
   ===================================================================== */
function mountPistonSim(root) {
  root.innerHTML = `
    <article class="sim-card">
      <div class="sim-head">
        <div>
          <p class="sim-kicker">Symulacja 2.1 · Praca objętościowa i I zasada termodynamiki</p>
          <h3 class="sim-title">Ruch tłoka w cylindrze a pole pod wykresem <i>p</i>(<i>V</i>)</h3>
        </div>
        <div class="sim-seg" role="group" aria-label="Rodzaj przemiany">
          <button type="button" data-pm="isoexp" aria-pressed="true">Rozprężanie izob.</button>
          <button type="button" data-pm="isoth" aria-pressed="false">Izoterma</button>
          <button type="button" data-pm="isocomp" aria-pressed="false">Sprężanie izob.</button>
        </div>
      </div>
      <div class="sim-grid">
        <div class="sim-pane">
          <div class="sim-pane-head"><strong>Cylinder z tłokiem</strong><span class="mono" data-el="piston-tag">Tłok w górę · gaz wykonuje pracę</span></div>
          <canvas class="sim-canvas" data-el="cyl" aria-label="Animowany cylinder z tłokiem i cząsteczkami gazu"></canvas>
        </div>
        <div class="sim-pane">
          <div class="sim-pane-head"><strong>Pole pod krzywą <i>p</i>(<i>V</i>)</strong><span class="mono" data-el="area-tag">W_g = +150 J</span></div>
          <canvas class="sim-canvas" data-el="pv" aria-label="Wykres p(V) z zaznaczonym polem odpowiadającym pracy"></canvas>
        </div>
      </div>
      <div class="sim-controls">
        <button type="button" class="quiet sim-play" data-el="play">Pauza</button>
        <label class="sim-range-wrap">
          <span class="mono" data-el="vread">V = 2,0 dm³</span>
          <input type="range" min="1.0" max="4.0" value="2.0" step="0.05" data-el="slider">
        </label>
        <span class="sim-hint">Przesuwaj tłok i obserwuj znak <i>W</i><sub>g</sub> oraz <i>W</i></span>
      </div>
      <div class="sim-telemetry">
        <div><span>Objętość <i>V</i></span><strong class="mono" data-el="vV">2,00 dm³</strong></div>
        <div><span>Ciśnienie <i>p</i></span><strong class="mono" data-el="vp">150 kPa</strong></div>
        <div><span>Praca gazu <i>W</i><sub>g</sub></span><strong class="mono" data-el="vWg">+150 J</strong></div>
        <div><span>Praca sił zewn. <i>W</i></span><strong class="mono" data-el="vW">−150 J</strong></div>
        <div><span>Bilans Δ<i>U</i> = <i>Q</i> + <i>W</i></span><strong data-el="vbal">Δ<i>U</i> &gt; 0, <i>Q</i> &gt; 0</strong></div>
      </div>
    </article>`;

  const q = sel => root.querySelector(`[data-el="${sel}"]`);
  const cylC = q("cyl"), pvC = q("pv"), slider = q("slider"), playBtn = q("play");
  const modeBtns = [...root.querySelectorAll("[data-pm]")];
  let mode = "isoexp", V = 2.0, playing = true, raf = 0;

  const gasParts = Array.from({ length: 18 }, (_, i) => ({
    rx: ((i * 37) % 100) / 100, ry: ((i * 53) % 100) / 100,
    vx: Math.cos(i * 1.1) * 1.5, vy: Math.sin(i * 1.7) * 1.5
  }));

  function phys() {
    if (mode === "isoexp") {
      const p = 150, wg = p * (V - 1.0);
      return { p, V0: 1.0, wg, w: -wg, tag: "Tłok w górę · gaz wypycha tłok", bal: "Δ<i>U</i> &gt; 0, <i>Q</i> &gt; 0" };
    }
    if (mode === "isoth") {
      const c = 240, p = c / V, wg = c * Math.log(V / 1.0);
      return { p, V0: 1.0, wg, w: -wg, tag: "Izoterma · <i>pV</i> = const", bal: "Δ<i>U</i> = 0, <i>Q</i> = <i>W</i><sub>g</sub>" };
    }
    const p = 120, wg = p * (V - 4.0);
    return { p, V0: 4.0, wg, w: -wg, tag: "Tłok w dół · siła zewnętrzna spręża gaz", bal: "Δ<i>U</i> &lt; 0, <i>Q</i> &lt; 0" };
  }

  function draw() {
    const pal = simPalette(), ph = phys();
    modeBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.pm === mode)));
    q("piston-tag").innerHTML = ph.tag;
    const wgStr = `${ph.wg >= 0 ? "+" : "−"}${Math.round(Math.abs(ph.wg))} J`;
    const wStr = `${ph.w >= 0 ? "+" : "−"}${Math.round(Math.abs(ph.w))} J`;
    q("area-tag").innerHTML = `<i>W</i><sub>g</sub> = ${wgStr}`;
    q("vread").textContent = `V = ${fmtPl(V, 2)} dm³`;
    q("vV").textContent = `${fmtPl(V, 2)} dm³`;
    q("vp").textContent = `${Math.round(ph.p)} kPa`;
    q("vWg").textContent = wgStr;
    q("vW").textContent = wStr;
    q("vbal").innerHTML = ph.bal;

    // Cylinder canvas
    const fc = fitCanvas(cylC, 210);
    if (fc) {
      const { ctx, w, h } = fc;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = pal.surface; ctx.fillRect(0, 0, w, h);
      const cw = Math.min(130, w * 0.42), cx = (w - cw) / 2, bot = h - 22, top = 22, maxH = bot - top;
      const frac = V / 4.5;
      const pistonY = bot - frac * (maxH - 22);

      // Gas fill
      ctx.fillStyle = ph.wg >= 0 ? pal.heatSoft : pal.ckeSoft;
      ctx.fillRect(cx + 2, pistonY + 12, cw - 4, bot - pistonY - 12);

      // Particles inside gas chamber
      const speedMul = Math.sqrt((ph.p * V) / 150) * 0.9;
      const gh = Math.max(20, bot - pistonY - 22);
      gasParts.forEach(pt => {
        pt.rx = (pt.rx + 0.008 * pt.vx * speedMul + 1) % 1;
        pt.ry = (pt.ry + 0.011 * pt.vy * speedMul + 1) % 1;
        const px = cx + 10 + pt.rx * (cw - 20);
        const py = pistonY + 18 + pt.ry * (gh - 8);
        ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = pal.heat; ctx.fill();
      });

      // Cylinder walls
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, bot); ctx.lineTo(cx + cw, bot); ctx.lineTo(cx + cw, top); ctx.stroke();

      // Hatched piston
      ctx.fillStyle = pal.plate; ctx.fillRect(cx + 2, pistonY, cw - 4, 12);
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.4; ctx.strokeRect(cx + 2, pistonY, cw - 4, 12);

      // Force arrow
      if (mode === "isocomp") {
        drawArrow(ctx, cx + cw / 2, pistonY - 28, cx + cw / 2, pistonY - 2, pal.cke, 2.6);
        ctx.fillStyle = pal.cke; ctx.font = "italic 13px Georgia,serif";
        ctx.fillText("F zew", cx + cw / 2 + 10, pistonY - 12);
      } else {
        drawArrow(ctx, cx + cw / 2, pistonY + 26, cx + cw / 2, pistonY - 12, pal.own, 2.6);
        ctx.fillStyle = pal.own; ctx.font = "italic 13px Georgia,serif";
        ctx.fillText("F g = pS", cx + cw + 10, pistonY + 10);
      }
    }

    // p(V) diagram
    const fp = fitCanvas(pvC, 210);
    if (fp) {
      const { ctx, w, h } = fp;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = pal.surface; ctx.fillRect(0, 0, w, h);
      const x0 = 46, y0 = 16, pw = w - 60, phh = h - 42;
      const X = v => x0 + (v / 4.5) * pw;
      const Y = p => y0 + phh - (p / 260) * phh;
      drawGrid(ctx, x0, y0, pw, phh, 9, 5, pal);

      // Shaded work area
      ctx.fillStyle = ph.wg >= 0 ? pal.heatSoft : pal.ckeSoft;
      ctx.beginPath();
      if (mode === "isoth") {
        ctx.moveTo(X(1.0), Y(0));
        for (let k = 0; k <= 40; k++) {
          const vv = 1.0 + ((V - 1.0) * k) / 40;
          ctx.lineTo(X(vv), Y(240 / vv));
        }
        ctx.lineTo(X(V), Y(0));
      } else {
        ctx.moveTo(X(ph.V0), Y(0)); ctx.lineTo(X(ph.V0), Y(ph.p)); ctx.lineTo(X(V), Y(ph.p)); ctx.lineTo(X(V), Y(0));
      }
      ctx.closePath(); ctx.fill();

      // Axes
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + phh); ctx.lineTo(x0 + pw + 8, y0 + phh); ctx.stroke();

      // Path curve
      ctx.strokeStyle = ph.wg >= 0 ? pal.heat : pal.cke; ctx.lineWidth = 2.6;
      ctx.beginPath();
      if (mode === "isoth") {
        for (let k = 0; k <= 40; k++) {
          const vv = 1.0 + (3.0 * k) / 40;
          k === 0 ? ctx.moveTo(X(vv), Y(240 / vv)) : ctx.lineTo(X(vv), Y(240 / vv));
        }
      } else {
        ctx.moveTo(X(1.0), Y(ph.p)); ctx.lineTo(X(4.0), Y(ph.p));
      }
      ctx.stroke();

      // Current state marker
      ctx.beginPath(); ctx.arc(X(V), Y(ph.p), 5, 0, Math.PI * 2);
      ctx.fillStyle = pal.surface; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = pal.ink; ctx.stroke();

      // Labels
      ctx.fillStyle = pal.muted; ctx.font = "12px sans-serif";
      ctx.textAlign = "right";
      [0, 100, 200].forEach(pv => ctx.fillText(String(pv), x0 - 6, Y(pv) + 4));
      ctx.textAlign = "center";
      [0, 1, 2, 3, 4].forEach(vv => ctx.fillText(String(vv), X(vv), y0 + phh + 16));
      ctx.fillStyle = pal.ink; ctx.font = "italic 13px Georgia,serif";
      ctx.fillText("p, kPa", 24, y0 + 10);
      ctx.fillText("V, dm³", x0 + pw - 8, y0 + phh + 16);
    }
  }

  const view = attachViewModeSwitch(root, {
    playBtn,
    onMode: (modeName) => {
      if (modeName === "static") { playing = false; playBtn.textContent = "Odtwórz"; }
      else { playing = true; playBtn.textContent = "Pauza"; }
      draw();
    }
  });

  function loop() {
    if (!view.isStatic()) {
      if (playing) {
        if (mode === "isocomp") {
          V = V <= 1.0 ? 4.0 : V - 0.015;
        } else {
          V = V >= 4.0 ? 1.0 : V + 0.015;
        }
        slider.value = V.toFixed(2);
      }
      draw();
    }
    raf = requestAnimationFrame(loop);
  }

  slider.addEventListener("input", () => { playing = false; playBtn.textContent = "Odtwórz"; V = Number(slider.value); draw(); });
  playBtn.addEventListener("click", () => { playing = !playing; playBtn.textContent = playing ? "Pauza" : "Odtwórz"; draw(); });
  modeBtns.forEach(b => b.addEventListener("click", () => {
    mode = b.dataset.pm;
    playing = false; playBtn.textContent = "Odtwórz";
    V = mode === "isocomp" ? 3.2 : 2.0;
    slider.value = String(V);
    draw();
  }));

  draw();
  raf = requestAnimationFrame(loop);
  return { stop: () => cancelAnimationFrame(raf), redraw: draw };
}

/* =====================================================================
   3. MECHANIKA · TEMAT 1: Rzut ukośny i poziomy (rozkład prędkości)
   ===================================================================== */
function mountProjectileSim(root) {
  root.innerHTML = `
    <article class="sim-card">
      <div class="sim-head">
        <div>
          <p class="sim-kicker">Symulacja M1 · Kinematyka dwuwymiarowa</p>
          <h3 class="sim-title">Rzut ukośny i poziomy: stała składowa <i>v</i><sub>x</sub> i zmienna <i>v</i><sub>y</sub>(<i>t</i>)</h3>
        </div>
        <div class="sim-seg" role="group" aria-label="Szybki wybór kąta">
          <button type="button" data-ang="0" aria-pressed="false">Poziomy (0°)</button>
          <button type="button" data-ang="45" aria-pressed="true">Ukośny (45°)</button>
          <button type="button" data-ang="65" aria-pressed="false">Stromy (65°)</button>
        </div>
      </div>
      <div class="sim-grid">
        <div class="sim-pane">
          <div class="sim-pane-head"><strong>Tor <i>y</i>(<i>x</i>) i wektory prędkości</strong><span class="mono" data-el="proj-tag">α = 45° · v₀ = 20 m/s</span></div>
          <canvas class="sim-canvas" data-el="traj" aria-label="Tor rzutu z rozkładem wektora prędkości"></canvas>
        </div>
        <div class="sim-pane">
          <div class="sim-pane-head"><strong>Wykres <i>v</i><sub>y</sub>(<i>t</i>)</strong><span class="mono" data-el="vy-tag">a_y = −g = const</span></div>
          <canvas class="sim-canvas" data-el="vyplot" aria-label="Wykres zależności składowej pionowej prędkości od czasu"></canvas>
        </div>
      </div>
      <div class="sim-controls">
        <button type="button" class="quiet sim-play" data-el="play">Pauza</button>
        <label class="sim-range-wrap">
          <span class="mono" data-el="tread">t = 1,44 s</span>
          <input type="range" min="0" max="100" value="50" step="1" data-el="slider">
        </label>
        <label class="sim-range-wrap" style="max-width:190px;">
          <span class="mono" data-el="aread">α = 45°</span>
          <input type="range" min="0" max="75" value="45" step="5" data-el="angslider">
        </label>
      </div>
      <div class="sim-telemetry">
        <div><span>Czas <i>t</i></span><strong class="mono" data-el="vt">1,44 s</strong></div>
        <div><span>Zasięg <i>x</i></span><strong class="mono" data-el="vx">20,4 m</strong></div>
        <div><span>Wysokość <i>y</i></span><strong class="mono" data-el="vy">10,2 m</strong></div>
        <div><span>Składowa <i>v</i><sub>x</sub></span><strong class="mono" data-el="vvx">14,1 m/s</strong></div>
        <div><span>Składowa <i>v</i><sub>y</sub></span><strong class="mono" data-el="vvy">0,0 m/s</strong></div>
      </div>
    </article>`;

  const q = sel => root.querySelector(`[data-el="${sel}"]`);
  const trajC = q("traj"), vyC = q("vyplot"), slider = q("slider"), angSlider = q("angslider"), playBtn = q("play");
  const angBtns = [...root.querySelectorAll("[data-ang]")];
  const v0 = 20, g = 9.81;
  let alpha = 45, frac = 0.5, playing = true, raf = 0;

  function flight() {
    const rad = (alpha * Math.PI) / 180;
    const h0 = alpha === 0 ? 20 : 0;
    const vx0 = v0 * Math.cos(rad), vy0 = v0 * Math.sin(rad);
    const tmax = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h0)) / g;
    const t = frac * tmax;
    const x = vx0 * t, y = Math.max(0, h0 + vy0 * t - 0.5 * g * t * t);
    const vy = vy0 - g * t;
    return { h0, vx0, vy0, tmax, t, x, y, vy };
  }

  function draw() {
    const p = simPalette(), fl = flight();
    angBtns.forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.ang) === alpha)));
    q("proj-tag").innerHTML = `α = ${alpha}° · <i>v</i><sub>0</sub> = 20 m/s`;
    q("vy-tag").innerHTML = fl.vy > 0.2 ? "Wznoszenie (<i>v</i><sub>y</sub> &gt; 0)" : fl.vy < -0.2 ? "Spadek (<i>v</i><sub>y</sub> &lt; 0)" : "Wierzchołek (<i>v</i><sub>y</sub> = 0)";
    q("tread").textContent = `t = ${fmtPl(fl.t, 2)} s`;
    q("aread").textContent = `α = ${alpha}°`;
    q("vt").textContent = `${fmtPl(fl.t, 2)} s`;
    q("vx").textContent = `${fmtPl(fl.x, 1)} m`;
    q("vy").textContent = `${fmtPl(fl.y, 1)} m`;
    q("vvx").textContent = `${fmtPl(fl.vx0, 1)} m/s`;
    q("vvy").textContent = `${fl.vy < -0.05 ? "−" : ""}${fmtPl(Math.abs(fl.vy), 1)} m/s`;

    // Trajectory
    const ft = fitCanvas(trajC, 215);
    if (ft) {
      const { ctx, w, h } = ft;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = p.surface; ctx.fillRect(0, 0, w, h);
      const x0 = 42, y0 = 18, pw = w - 58, ph = h - 42;
      const X = xx => x0 + (xx / 45) * pw;
      const Y = yy => y0 + ph - (yy / 24) * ph;
      drawGrid(ctx, x0, y0, pw, ph, 9, 6, p);

      ctx.strokeStyle = p.ink; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + ph); ctx.lineTo(x0 + pw + 8, y0 + ph); ctx.stroke();

      // Full parabola
      ctx.strokeStyle = p.subtle; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let k = 0; k <= 60; k++) {
        const tt = (fl.tmax * k) / 60, xx = fl.vx0 * tt, yy = Math.max(0, fl.h0 + fl.vy0 * tt - 0.5 * g * tt * tt);
        k === 0 ? ctx.moveTo(X(xx), Y(yy)) : ctx.lineTo(X(xx), Y(yy));
      }
      ctx.stroke(); ctx.setLineDash([]);

      // Travelled arc
      ctx.strokeStyle = p.ink; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let k = 0; k <= 40; k++) {
        const tt = (fl.t * k) / 40, xx = fl.vx0 * tt, yy = Math.max(0, fl.h0 + fl.vy0 * tt - 0.5 * g * tt * tt);
        k === 0 ? ctx.moveTo(X(xx), Y(yy)) : ctx.lineTo(X(xx), Y(yy));
      }
      ctx.stroke();

      const px = X(fl.x), py = Y(fl.y), sc = 2.1;
      drawArrow(ctx, px, py, px + fl.vx0 * sc, py, p.cke, 2.2);
      drawArrow(ctx, px, py, px, py - fl.vy * sc, p.heat, 2.2);
      drawArrow(ctx, px, py, px + fl.vx0 * sc, py - fl.vy * sc, p.ink, 2.4);
      ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = p.heat; ctx.fill();

      ctx.fillStyle = p.muted; ctx.font = "12px sans-serif";
      ctx.textAlign = "right";
      [0, 10, 20].forEach(yy => ctx.fillText(String(yy), x0 - 6, Y(yy) + 4));
      ctx.textAlign = "center";
      [0, 15, 30, 45].forEach(xx => ctx.fillText(String(xx), X(xx), y0 + ph + 16));
      ctx.fillStyle = p.ink; ctx.font = "italic 13px Georgia,serif";
      ctx.fillText("y, m", 22, y0 + 10);
      ctx.textAlign = "right";
      ctx.fillText("x, m", x0 + pw, y0 + ph - 7);
    }

    // vy(t) graph
    const fv = fitCanvas(vyC, 215);
    if (fv) {
      const { ctx, w, h } = fv;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = p.surface; ctx.fillRect(0, 0, w, h);
      const x0 = 44, y0 = 18, pw = w - 58, ph = h - 42;
      const X = tt => x0 + (tt / 4.2) * pw;
      const Y = vv => y0 + ph - ((vv + 22) / 44) * ph;
      drawGrid(ctx, x0, y0, pw, ph, 7, 4, p);

      ctx.strokeStyle = p.borderStrong; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x0, Y(0)); ctx.lineTo(x0 + pw, Y(0)); ctx.stroke();
      ctx.strokeStyle = p.ink; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + ph); ctx.stroke();

      ctx.strokeStyle = p.heat; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(fl.vy0));
      ctx.lineTo(X(fl.tmax), Y(fl.vy0 - g * fl.tmax));
      ctx.stroke();

      ctx.beginPath(); ctx.arc(X(fl.t), Y(fl.vy), 5, 0, Math.PI * 2);
      ctx.fillStyle = p.surface; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = p.heat; ctx.stroke();

      ctx.fillStyle = p.muted; ctx.font = "12px sans-serif";
      ctx.textAlign = "right";
      [-20, 0, 20].forEach(vv => ctx.fillText(String(vv), x0 - 6, Y(vv) + 4));
      ctx.textAlign = "center";
      [0, 1, 2, 3, 4].forEach(tt => ctx.fillText(String(tt), X(tt), y0 + ph + 16));
      ctx.fillStyle = p.ink; ctx.font = "italic 13px Georgia,serif";
      ctx.fillText("vᵧ", 18, y0 + 10);
      ctx.textAlign = "right";
      ctx.fillText("t, s", x0 + pw, Y(0) - 7);
    }
  }

  const view = attachViewModeSwitch(root, {
    playBtn,
    onMode: (modeName) => {
      if (modeName === "static") { playing = false; playBtn.textContent = "Odtwórz"; }
      else { playing = true; playBtn.textContent = "Pauza"; }
      draw();
    }
  });

  function loop() {
    if (!view.isStatic()) {
      if (playing) {
        frac = frac >= 1 ? 0 : frac + 0.0045;
        slider.value = String(Math.round(frac * 100));
      }
      draw();
    }
    raf = requestAnimationFrame(loop);
  }

  slider.addEventListener("input", () => { playing = false; playBtn.textContent = "Odtwórz"; frac = Number(slider.value) / 100; draw(); });
  angSlider.addEventListener("input", () => { alpha = Number(angSlider.value); draw(); });
  playBtn.addEventListener("click", () => { playing = !playing; playBtn.textContent = playing ? "Pauza" : "Odtwórz"; draw(); });
  angBtns.forEach(b => b.addEventListener("click", () => { alpha = Number(b.dataset.ang); angSlider.value = String(alpha); draw(); }));

  draw();
  raf = requestAnimationFrame(loop);
  return { stop: () => cancelAnimationFrame(raf), redraw: draw };
}

/* =====================================================================
   4. BRYŁA SZTYWNA · TEMAT 3: Toczenie bez poślizgu i cykloida
   ===================================================================== */
function mountRollingSim(root) {
  root.innerHTML = `
    <article class="sim-card">
      <div class="sim-head">
        <div>
          <p class="sim-kicker">Symulacja B3 · Kinematyka bryły sztywnej</p>
          <h3 class="sim-title">Toczenie bez poślizgu: cykloida oraz prędkości 0, <i>v</i>, 2<i>v</i></h3>
        </div>
        <div class="sim-seg" role="group" aria-label="Tryb wektorów">
          <button type="button" data-vm="total" aria-pressed="true">Wypadkowe (0 · v · 2v)</button>
          <button type="button" data-vm="parts" aria-pressed="false">Składowe (v<sub>post</sub> + v<sub>obr</sub>)</button>
        </div>
      </div>
      <div class="sim-pane">
        <div class="sim-pane-head"><strong>Koło, ślad punktu <i>P</i> (cykloida) i rozkład prędkości</strong><span class="mono" data-el="vtag">v_styk = 0</span></div>
        <canvas class="sim-canvas" data-el="wheel" aria-label="Animowane koło toczące się bez poślizgu"></canvas>
      </div>
      <div class="sim-controls">
        <button type="button" class="quiet sim-play" data-el="play">Pauza</button>
        <label class="sim-range-wrap">
          <span class="mono" data-el="phiread">φ = 180°</span>
          <input type="range" min="0" max="450" value="180" step="2" data-el="slider">
        </label>
        <span class="sim-hint">Obserwuj punkt styku <i>C</i> (chwilowo spoczywa) oraz górę koła (2<i>v</i>)</span>
      </div>
      <div class="sim-telemetry">
        <div><span>Kąt obrotu <i>φ</i></span><strong class="mono" data-el="vphi">180°</strong></div>
        <div><span>Prędkość styku <i>C</i></span><strong class="mono">0 m/s</strong></div>
        <div><span>Prędkość środka <i>S</i></span><strong class="mono"><i>v</i></strong></div>
        <div><span>Prędkość góry <i>G</i></span><strong class="mono">2<i>v</i></strong></div>
        <div><span>Warunek toczenia</span><strong class="mono"><i>v</i> = <i>ωR</i></strong></div>
      </div>
    </article>`;

  const q = sel => root.querySelector(`[data-el="${sel}"]`);
  const wheelC = q("wheel"), slider = q("slider"), playBtn = q("play");
  const vmBtns = [...root.querySelectorAll("[data-vm]")];
  let phiDeg = 180, vmode = "total", playing = true, raf = 0;

  function draw() {
    const p = simPalette();
    vmBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.vm === vmode)));
    q("phiread").textContent = `φ = ${Math.round(phiDeg)}°`;
    q("vphi").textContent = `${Math.round(phiDeg)}°`;
    q("vtag").textContent = vmode === "total" ? "Wektor górny = 2v · styk C = 0" : "v(styk) = v − ωR = 0";

    const fw = fitCanvas(wheelC, 225);
    if (!fw) return;
    const { ctx, w, h } = fw;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = p.surface; ctx.fillRect(0, 0, w, h);

    const R = Math.min(54, h * 0.27);
    const groundY = h - 34;
    const startX = Math.max(70, w * 0.14);
    const maxSpan = w - startX - 95;
    const phi = (phiDeg * Math.PI) / 180;
    const maxPhi = 2.5 * Math.PI;
    const cx = startX + (phi / maxPhi) * maxSpan;
    const cy = groundY - R;

    // Ground & hatch
    ctx.strokeStyle = p.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, groundY); ctx.lineTo(w - 20, groundY); ctx.stroke();
    ctx.strokeStyle = p.borderStrong; ctx.lineWidth = 1;
    for (let gx = 24; gx < w - 20; gx += 14) {
      ctx.beginPath(); ctx.moveTo(gx, groundY); ctx.lineTo(gx - 8, groundY + 9); ctx.stroke();
    }

    // Traced cycloid for rim point P starting at bottom (0 rad)
    ctx.strokeStyle = p.heat; ctx.lineWidth = 2;
    ctx.beginPath();
    const steps = 90;
    for (let k = 0; k <= steps; k++) {
      const a = (phi * k) / steps;
      const sx = startX + (a / maxPhi) * maxSpan;
      const px = sx - R * Math.sin(a);
      const py = cy + R * Math.cos(a);
      k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Wheel body + spokes
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = p.plate; ctx.fill();
    ctx.strokeStyle = p.ink; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = p.borderStrong; ctx.lineWidth = 1.2;
    for (let k = 0; k < 4; k++) {
      const a = phi + (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(cx - R * Math.cos(a), cy - R * Math.sin(a));
      ctx.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a));
      ctx.stroke();
    }

    // Rim tracer point P
    const ppx = cx - R * Math.sin(phi), ppy = cy + R * Math.cos(phi);
    ctx.beginPath(); ctx.arc(ppx, ppy, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = p.heat; ctx.fill();

    // Key points S (center), G (top), C (contact)
    const vLen = Math.min(48, w * 0.08);
    if (vmode === "total") {
      drawArrow(ctx, cx, cy, cx + vLen, cy, p.cke, 2.4);
      drawArrow(ctx, cx, cy - R, cx + 2 * vLen, cy - R, p.heat, 2.6);
      ctx.fillStyle = p.cke; ctx.font = "italic 13px Georgia,serif"; ctx.fillText("v", cx + vLen + 5, cy + 4);
      ctx.fillStyle = p.heat; ctx.fillText("2v", cx + 2 * vLen + 6, cy - R + 4);
      ctx.fillStyle = p.own; ctx.fillText("C (v=0)", cx + 8, groundY - 6);
    } else {
      // Translational (blue) + rotational (green)
      drawArrow(ctx, cx, cy, cx + vLen, cy, p.cke, 2.2);
      drawArrow(ctx, cx, cy - R - 4, cx + vLen, cy - R - 4, p.cke, 2);
      drawArrow(ctx, cx, cy - R + 4, cx + vLen, cy - R + 4, p.own, 2);
      drawArrow(ctx, cx, groundY - 5, cx + vLen, groundY - 5, p.cke, 2);
      drawArrow(ctx, cx, groundY - 13, cx - vLen, groundY - 13, p.own, 2);
    }
    [cy, cy - R, groundY].forEach(yy => {
      ctx.beginPath(); ctx.arc(cx, yy, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = p.ink; ctx.fill();
    });
  }

  const view = attachViewModeSwitch(root, {
    playBtn,
    onMode: (modeName) => {
      if (modeName === "static") { playing = false; playBtn.textContent = "Odtwórz"; }
      else { playing = true; playBtn.textContent = "Pauza"; }
      draw();
    }
  });

  function loop() {
    if (!view.isStatic()) {
      if (playing) {
        phiDeg = phiDeg >= 450 ? 0 : phiDeg + 1.4;
        slider.value = String(Math.round(phiDeg));
      }
      draw();
    }
    raf = requestAnimationFrame(loop);
  }

  slider.addEventListener("input", () => { playing = false; playBtn.textContent = "Odtwórz"; phiDeg = Number(slider.value); draw(); });
  playBtn.addEventListener("click", () => { playing = !playing; playBtn.textContent = playing ? "Pauza" : "Odtwórz"; draw(); });
  vmBtns.forEach(b => b.addEventListener("click", () => { vmode = b.dataset.vm; draw(); }));

  draw();
  raf = requestAnimationFrame(loop);
  return { stop: () => cancelAnimationFrame(raf), redraw: draw };
}

/* =====================================================================
   5. GRAWITACJA · TEMAT 2: II prawo Keplera (równe pola i energia)
   ===================================================================== */
function mountKeplerSim(root) {
  root.innerHTML = `
    <article class="sim-card">
      <div class="sim-head">
        <div>
          <p class="sim-kicker">Symulacja G2 · Orbity eliptyczne i zachowanie energii</p>
          <h3 class="sim-title">II prawo Keplera: równe pola w równych czasach oraz bilans <i>E</i><sub>k</sub> + <i>E</i><sub>p</sub></h3>
        </div>
        <div class="sim-seg" role="group" aria-label="Mimośród orbity">
          <button type="button" data-ecc="0.00" aria-pressed="false">Okrąg (0,0)</button>
          <button type="button" data-ecc="0.55" aria-pressed="true">Elipsa (0,55)</button>
          <button type="button" data-ecc="0.68" aria-pressed="false">Kometa (0,68)</button>
        </div>
      </div>
      <div class="sim-grid">
        <div class="sim-pane">
          <div class="sim-pane-head"><strong>Orbita wokół gwiazdy <i>M</i></strong><span class="mono" data-el="ktag">Mimośród e = 0,55</span></div>
          <canvas class="sim-canvas" data-el="orbit" aria-label="Symulacja orbity eliptycznej i wycinków o jednakowych polach"></canvas>
        </div>
        <div class="sim-pane">
          <div class="sim-pane-head"><strong>Energia mechaniczna</strong><span class="mono">E = E<sub>k</sub> + E<sub>p</sub> = const</span></div>
          <canvas class="sim-canvas" data-el="energy" aria-label="Wykres słupkowy energii kinetycznej, potencjalnej i całkowitej"></canvas>
        </div>
      </div>
      <div class="sim-controls">
        <button type="button" class="quiet sim-play" data-el="play">Pauza</button>
        <label class="sim-range-wrap">
          <span class="mono" data-el="eread">e = 0,55</span>
          <input type="range" min="0" max="0.68" value="0.55" step="0.01" data-el="slider">
        </label>
        <span class="sim-hint">W peryhelium planeta przyspiesza, zamiatając szerszy kątowy wycinek</span>
      </div>
      <div class="sim-telemetry">
        <div><span>Odległość <i>r</i> / <i>a</i></span><strong class="mono" data-el="vr">0,45</strong></div>
        <div><span>Prędkość wzgl. <i>v</i></span><strong class="mono" data-el="vv">1,86</strong></div>
        <div><span>Energia <i>E</i><sub>k</sub></span><strong class="mono" data-el="vek">+1,72</strong></div>
        <div><span>Energia <i>E</i><sub>p</sub></span><strong class="mono" data-el="vep">−2,22</strong></div>
        <div><span>Energia całkowita</span><strong class="mono">−0,50 (const)</strong></div>
      </div>
    </article>`;

  const q = sel => root.querySelector(`[data-el="${sel}"]`);
  const orbC = q("orbit"), enC = q("energy"), slider = q("slider"), playBtn = q("play");
  const eccBtns = [...root.querySelectorAll("[data-ecc]")];
  let e = 0.55, M = 0.4, playing = true, raf = 0;

  function solveE(meanAnom, ecc) {
    let E = meanAnom;
    for (let i = 0; i < 8; i++) E -= (E - ecc * Math.sin(E) - meanAnom) / (1 - ecc * Math.cos(E));
    return E;
  }

  function posAtM(meanAnom, ecc) {
    const E = solveE(meanAnom, ecc), b = Math.sqrt(1 - ecc * ecc);
    const x = Math.cos(E), y = b * Math.sin(E);
    const r = Math.hypot(x - ecc, y); // star at (+e, 0) so perihelion is right
    return { x, y, r, E };
  }

  function draw() {
    const p = simPalette();
    eccBtns.forEach(b => b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.ecc) - e) < 0.015)));
    q("ktag").textContent = `Mimośród e = ${fmtPl(e, 2)}`;
    q("eread").textContent = `e = ${fmtPl(e, 2)}`;

    const cur = posAtM(M, e);
    const Ep = -1 / cur.r, Ek = -0.5 - Ep, vRel = Math.sqrt(Math.max(0, 2 * Ek));
    q("vr").textContent = fmtPl(cur.r, 2);
    q("vv").textContent = fmtPl(vRel, 2);
    q("vek").textContent = `+${fmtPl(Ek, 2)}`;
    q("vep").textContent = `−${fmtPl(Math.abs(Ep), 2)}`;

    // Orbit canvas
    const fo = fitCanvas(orbC, 215);
    if (fo) {
      const { ctx, w, h } = fo;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = p.surface; ctx.fillRect(0, 0, w, h);
      const scale = Math.min(w * 0.39, h * 0.41);
      const cx = w * 0.5, cy = h * 0.5;
      const X = xx => cx + xx * scale, Y = yy => cy - yy * scale;
      const starX = X(e), starY = Y(0);

      // Two reference equal-time Kepler sectors (perihelion & aphelion) + live wedge
      const drawWedge = (m0, m1, fill, stroke) => {
        ctx.beginPath();
        ctx.moveTo(starX, starY);
        for (let k = 0; k <= 24; k++) {
          const pt = posAtM(m0 + ((m1 - m0) * k) / 24, e);
          ctx.lineTo(X(pt.x), Y(pt.y));
        }
        ctx.closePath();
        ctx.fillStyle = fill; ctx.fill();
        ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke();
      };
      drawWedge(-0.22, 0.22, p.heatSoft, p.heat);
      drawWedge(Math.PI - 0.22, Math.PI + 0.22, p.ckeSoft, p.cke);
      drawWedge(M - 0.22, M, p.ownSoft, p.own);

      // Ellipse outline
      const b = Math.sqrt(1 - e * e);
      ctx.strokeStyle = p.ink; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(cx, cy, scale, scale * b, 0, 0, Math.PI * 2); ctx.stroke();

      // Star at focus
      ctx.beginPath(); ctx.arc(starX, starY, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = p.work; ctx.fill();
      ctx.strokeStyle = p.ink; ctx.lineWidth = 1.2; ctx.stroke();

      // Radius vector & planet
      const px = X(cur.x), py = Y(cur.y);
      ctx.save(); ctx.strokeStyle = p.subtle; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(starX, starY); ctx.lineTo(px, py); ctx.stroke(); ctx.restore();

      // Velocity tangent & force
      const vx = -Math.sin(cur.E), vy = b * Math.cos(cur.E), vLen = Math.hypot(vx, vy) || 1;
      const vDraw = 18 * vRel;
      drawArrow(ctx, px, py, px + (vx / vLen) * vDraw, py - (vy / vLen) * vDraw, p.cke, 2.2);
      const fx = starX - px, fy = starY - py, fL = Math.hypot(fx, fy) || 1;
      drawArrow(ctx, px, py, px + (fx / fL) * Math.min(36, 14 / (cur.r * cur.r)), py + (fy / fL) * Math.min(36, 14 / (cur.r * cur.r)), p.heat, 2.2);

      ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = p.ink; ctx.fill();
    }

    // Energy bars canvas
    const fe = fitCanvas(enC, 215);
    if (fe) {
      const { ctx, w, h } = fe;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = p.surface; ctx.fillRect(0, 0, w, h);
      const zeroY = h * 0.48, maxBar = h * 0.4, scaleE = maxBar / 3.4;
      ctx.strokeStyle = p.borderStrong; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(28, zeroY); ctx.lineTo(w - 20, zeroY); ctx.stroke();
      ctx.fillStyle = p.muted; ctx.font = "12px sans-serif"; ctx.fillText("0", 12, zeroY + 4);

      const bars = [
        { label: "E k", val: Ek, col: p.own, x: w * 0.2 },
        { label: "E p", val: Ep, col: p.heat, x: w * 0.48 },
        { label: "E całk.", val: -0.5, col: p.cke, x: w * 0.76 }
      ];
      const bw = Math.min(54, w * 0.16);
      bars.forEach(bar => {
        const bh = bar.val * scaleE;
        ctx.fillStyle = bar.col;
        if (bh >= 0) ctx.fillRect(bar.x - bw / 2, zeroY - bh, bw, bh);
        else ctx.fillRect(bar.x - bw / 2, zeroY, bw, -bh);
        ctx.fillStyle = p.ink; ctx.font = "600 12px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(bar.label, bar.x, h - 10);
      });
    }
  }

  const view = attachViewModeSwitch(root, {
    playBtn,
    onMode: (modeName) => {
      if (modeName === "static") { playing = false; playBtn.textContent = "Odtwórz"; }
      else { playing = true; playBtn.textContent = "Pauza"; }
      draw();
    }
  });

  function loop() {
    if (!view.isStatic()) {
      if (playing) M = (M + 0.018) % (Math.PI * 2);
      draw();
    }
    raf = requestAnimationFrame(loop);
  }

  slider.addEventListener("input", () => { e = Number(slider.value); draw(); });
  playBtn.addEventListener("click", () => { playing = !playing; playBtn.textContent = playing ? "Pauza" : "Odtwórz"; draw(); });
  eccBtns.forEach(b => b.addEventListener("click", () => { e = Number(b.dataset.ecc); slider.value = String(e); draw(); }));

  draw();
  raf = requestAnimationFrame(loop);
  return { stop: () => cancelAnimationFrame(raf), redraw: draw };
}

/* =====================================================================
   6. TERMODYNAMIKA · TEMAT 4: Silnik cieplny i pompa ciepła (Carnot)
   ===================================================================== */
function mountEngineSim(root) {
  root.innerHTML = `
    <article class="sim-card">
      <div class="sim-head">
        <div>
          <p class="sim-kicker">Symulacja 4.1 · Maszyny cieplne i granica Carnota</p>
          <h3 class="sim-title">Przepływ energii oraz maksymalna sprawność <i>η</i><sub>max</sub> i efektywność EPC<sub>max</sub></h3>
        </div>
        <div class="sim-seg" role="group" aria-label="Tryb maszyny">
          <button type="button" data-dev="engine" aria-pressed="true">Silnik cieplny</button>
          <button type="button" data-dev="pump" aria-pressed="false">Pompa ciepła</button>
        </div>
      </div>
      <div class="sim-grid">
        <div class="sim-pane">
          <div class="sim-pane-head"><strong>Bilans strumieni ciepła i pracy</strong><span class="mono" data-el="ftag">Q pob = W + Q odd</span></div>
          <canvas class="sim-canvas" data-el="flow" aria-label="Animowany przepływ ciepła między grzejnikiem i chłodnicą"></canvas>
        </div>
        <div class="sim-pane">
          <div class="sim-pane-head"><strong data-el="bhead">Podział ciepła pobranego (Carnot)</strong><span class="mono" data-el="btag">η max = 40,0 %</span></div>
          <canvas class="sim-canvas" data-el="bars" aria-label="Wykres sprawności lub współczynnika EPC"></canvas>
        </div>
      </div>
      <div class="sim-controls">
        <label class="sim-range-wrap">
          <span class="mono" data-el="thread">T<sub>gor</sub> = 500 K</span>
          <input type="range" min="360" max="720" value="500" step="10" data-el="th">
        </label>
        <label class="sim-range-wrap">
          <span class="mono" data-el="tcread">T<sub>zim</sub> = 300 K</span>
          <input type="range" min="240" max="340" value="300" step="5" data-el="tc">
        </label>
        <span class="sim-hint">Większa różnica temperatur zwiększa <i>η</i><sub>max</sub> silnika, ale obniża EPC pompy</span>
      </div>
      <div class="sim-telemetry">
        <div><span>Grzejnik <i>T</i><sub>gor</sub></span><strong class="mono" data-el="vtg">500 K</strong></div>
        <div><span>Chłodnica <i>T</i><sub>zim</sub></span><strong class="mono" data-el="vtz">300 K</strong></div>
        <div><span data-el="mlab">Sprawność <i>η</i><sub>max</sub></span><strong class="mono" data-el="mval">40,0 %</strong></div>
        <div><span>Praca <i>W</i> (na 100 J)</span><strong class="mono" data-el="vw">40,0 J</strong></div>
        <div><span>Stosunek <i>Q</i><sub>odd</sub> / <i>Q</i><sub>pob</sub></span><strong class="mono" data-el="vrat">0,60</strong></div>
      </div>
    </article>`;

  const q = sel => root.querySelector(`[data-el="${sel}"]`);
  const flowC = q("flow"), barsC = q("bars"), thS = q("th"), tcS = q("tc");
  const devBtns = [...root.querySelectorAll("[data-dev]")];
  let dev = "engine", Th = 500, Tc = 300, phase = 0, raf = 0;

  function draw() {
    const p = simPalette();
    const eta = (Th - Tc) / Th;
    const epc = Th / (Th - Tc);
    devBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.dev === dev)));
    q("thread").innerHTML = `<i>T</i><sub>gor</sub> = ${Th} K`;
    q("tcread").innerHTML = `<i>T</i><sub>zim</sub> = ${Tc} K`;
    q("vtg").textContent = `${Th} K`;
    q("vtz").textContent = `${Tc} K`;

    if (dev === "engine") {
      q("ftag").innerHTML = "<i>Q</i><sub>pob</sub> = <i>W</i> + <i>Q</i><sub>odd</sub>";
      q("bhead").textContent = "Sprawność Carnota";
      q("btag").innerHTML = `<i>η</i><sub>max</sub> = ${fmtPl(eta * 100, 1)} %`;
      q("mlab").innerHTML = "Sprawność <i>η</i><sub>max</sub>";
      q("mval").textContent = `${fmtPl(eta * 100, 1)} %`;
      q("vw").textContent = `${fmtPl(eta * 100, 1)} J`;
      q("vrat").textContent = fmtPl(1 - eta, 2);
    } else {
      q("ftag").innerHTML = "<i>Q</i><sub>odd</sub> = <i>Q</i><sub>pob</sub> + <i>W</i>";
      q("bhead").textContent = "Efektywność pompy (w przeliczeniu na 100 J pracy)";
      q("btag").textContent = `EPC max = ${fmtPl(epc, 2)}`;
      q("mlab").textContent = "Granica EPC max";
      q("mval").textContent = fmtPl(epc, 2);
      q("vw").textContent = `${Math.round(epc * 100)} J odd.`;
      q("vrat").textContent = fmtPl(epc / (epc - 1), 2);
    }

    // Flow diagram canvas
    const ff = fitCanvas(flowC, 215);
    if (ff) {
      const { ctx, w, h } = ff;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = p.surface; ctx.fillRect(0, 0, w, h);
      const bx = w * 0.16, bw = Math.min(144, w * 0.44);

      const drawBox = (y, hh, title, sub, fill) => {
        ctx.fillStyle = fill; ctx.fillRect(bx, y, bw, hh);
        ctx.strokeStyle = p.ink; ctx.lineWidth = 1.6; ctx.strokeRect(bx, y, bw, hh);
        ctx.fillStyle = p.ink; ctx.font = "600 12px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(title, bx + bw / 2, y + (sub ? 17 : hh / 2 + 4));
        if (sub) { ctx.font = "italic 12px Georgia,serif"; ctx.fillText(sub, bx + bw / 2, y + 32); }
      };

      drawBox(12, 38, "GRZEJNIK", `T = ${Th} K`, p.heatSoft);
      drawBox(88, 40, dev === "engine" ? "SILNIK" : "POMPA CIEPŁA", "", p.plate);
      drawBox(166, 38, "CHŁODNICA", `T = ${Tc} K`, p.ckeSoft);

      const cx = bx + bw / 2;
      if (dev === "engine") {
        drawArrow(ctx, cx, 50, cx, 88, p.heat, 4.2);
        drawArrow(ctx, cx, 128, cx, 166, p.cke, 2.2 + 2.4 * (1 - eta));
        drawArrow(ctx, bx + bw, 108, bx + bw + 58, 108, p.own, 1.8 + 3.2 * eta);
        ctx.fillStyle = p.heat; ctx.font = "italic 13px Georgia,serif"; ctx.textAlign = "left";
        ctx.fillText("Q pob", cx + 10, 74);
        ctx.fillStyle = p.cke; ctx.fillText("Q odd", cx + 10, 152);
        ctx.fillStyle = p.own; ctx.fillText("W", bx + bw + 64, 112);

        for (let i = 0; i < 3; i++) {
          const u = (phase + i / 3) % 1;
          ctx.beginPath(); ctx.arc(cx, 54 + u * 30, 3, 0, Math.PI * 2); ctx.fillStyle = p.heat; ctx.fill();
          ctx.beginPath(); ctx.arc(cx, 132 + u * 30, 2.6, 0, Math.PI * 2); ctx.fillStyle = p.cke; ctx.fill();
          ctx.beginPath(); ctx.arc(bx + bw + 6 + u * 46, 108, 2.8, 0, Math.PI * 2); ctx.fillStyle = p.own; ctx.fill();
        }
      } else {
        drawArrow(ctx, cx, 166, cx, 128, p.cke, 3.2);
        drawArrow(ctx, cx, 88, cx, 50, p.heat, 4.4);
        drawArrow(ctx, bx + bw + 58, 108, bx + bw, 108, p.own, 2.6);
        ctx.fillStyle = p.heat; ctx.font = "italic 13px Georgia,serif"; ctx.textAlign = "left";
        ctx.fillText("Q odd", cx + 10, 74);
        ctx.fillStyle = p.cke; ctx.fillText("Q pob", cx + 10, 152);
        ctx.fillStyle = p.own; ctx.fillText("W", bx + bw + 64, 112);

        for (let i = 0; i < 3; i++) {
          const u = (phase + i / 3) % 1;
          ctx.beginPath(); ctx.arc(cx, 162 - u * 30, 2.8, 0, Math.PI * 2); ctx.fillStyle = p.cke; ctx.fill();
          ctx.beginPath(); ctx.arc(cx, 84 - u * 30, 3.2, 0, Math.PI * 2); ctx.fillStyle = p.heat; ctx.fill();
          ctx.beginPath(); ctx.arc(bx + bw + 52 - u * 46, 108, 2.6, 0, Math.PI * 2); ctx.fillStyle = p.own; ctx.fill();
        }
      }
    }

    // Bars canvas
    const fb = fitCanvas(barsC, 215);
    if (fb) {
      const { ctx, w, h } = fb;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = p.surface; ctx.fillRect(0, 0, w, h);
      const x0 = 26, bw = w - 52;
      if (dev === "engine") {
        const wPart = bw * eta;
        ctx.fillStyle = p.own; ctx.fillRect(x0, 74, wPart, 42);
        ctx.fillStyle = p.cke; ctx.fillRect(x0 + wPart, 74, bw - wPart, 42);
        ctx.strokeStyle = p.ink; ctx.lineWidth = 1.4; ctx.strokeRect(x0, 74, bw, 42);
        ctx.fillStyle = p.ink; ctx.font = "600 12.5px sans-serif"; ctx.textAlign = "left";
        ctx.fillText(`Praca W: ${fmtPl(eta * 100, 1)} %`, x0, 62);
        ctx.textAlign = "right";
        ctx.fillText(`Strata Q odd: ${fmtPl((1 - eta) * 100, 1)} %`, x0 + bw, 138);
      } else {
        const maxEpc = 12;
        const wBar = (1 / maxEpc) * bw;
        const qPobBar = Math.min(bw - wBar, ((epc - 1) / maxEpc) * bw);
        ctx.fillStyle = p.own; ctx.fillRect(x0, 56, wBar, 30);
        ctx.fillStyle = p.cke; ctx.fillRect(x0 + wBar, 56, qPobBar, 30);
        ctx.strokeStyle = p.ink; ctx.strokeRect(x0, 56, Math.min(bw, wBar + qPobBar), 30);
        ctx.fillStyle = p.heat; ctx.fillRect(x0, 122, Math.min(bw, (epc / maxEpc) * bw), 30);
        ctx.strokeRect(x0, 122, Math.min(bw, (epc / maxEpc) * bw), 30);
        ctx.fillStyle = p.ink; ctx.font = "600 12px sans-serif"; ctx.textAlign = "left";
        ctx.fillText("W (100%) + Q pobrane", x0, 46);
        ctx.fillText(`Q oddane = ${fmtPl(epc, 2)} · W`, x0, 112);
      }
    }
  }

  const view = attachViewModeSwitch(root, {
    onMode: (modeName) => {
      if (modeName === "static") phase = 0.35;
      draw();
    }
  });

  function loop() {
    if (!view.isStatic()) {
      phase = (phase + 0.012) % 1;
      draw();
    }
    raf = requestAnimationFrame(loop);
  }

  thS.addEventListener("input", () => { Th = Number(thS.value); draw(); });
  tcS.addEventListener("input", () => { Tc = Number(tcS.value); draw(); });
  devBtns.forEach(b => b.addEventListener("click", () => { dev = b.dataset.dev; draw(); }));

  draw();
  raf = requestAnimationFrame(loop);
  return { stop: () => cancelAnimationFrame(raf), redraw: draw };
}

/* =====================================================================
   7. MECHANIKA · TEMAT 3: Ruch po okręgu (v, ad, as)
   ===================================================================== */
function mountCircleSim(root) {
  root.innerHTML = `
    <article class="sim-card">
      <div class="sim-head">
        <div>
          <p class="sim-kicker">Symulacja M3 · Dynamika i kinematyka po okręgu</p>
          <h3 class="sim-title">Wektory prędkości <i>v</i> oraz przyspieszeń: dośrodkowego <i>a</i><sub>d</sub> i stycznego <i>a</i><sub>s</sub></h3>
        </div>
        <div class="sim-seg" role="group" aria-label="Tryb ruchu po okręgu">
          <button type="button" data-cm="uni" aria-pressed="true">Jednostajny (a<sub>s</sub> = 0)</button>
          <button type="button" data-cm="acc" aria-pressed="false">Przyspieszony</button>
          <button type="button" data-cm="dec" aria-pressed="false">Opóźniony</button>
        </div>
      </div>
      <div class="sim-pane">
        <div class="sim-pane-head"><strong>Tor kołowy (<i>r</i> = 2,0 m) i składanie przyspieszeń</strong><span class="mono" data-el="ctag">a ⊥ v (ruch jednostajny)</span></div>
        <canvas class="sim-canvas" data-el="circ" aria-label="Animowany ruch punktu po okręgu z wektorami v, ad i as"></canvas>
      </div>
      <div class="sim-controls">
        <button type="button" class="quiet sim-play" data-el="play">Pauza</button>
        <label class="sim-range-wrap">
          <span class="mono" data-el="vread">v = 3,0 m/s</span>
          <input type="range" min="1.2" max="5.0" value="3.0" step="0.2" data-el="slider">
        </label>
        <span class="sim-hint">Zauważ, że <i>a</i><sub>d</sub> zawsze celuje do środka okręgu (prostopadle do <i>v</i>)</span>
      </div>
      <div class="sim-telemetry">
        <div><span>Promień <i>r</i></span><strong class="mono">2,0 m</strong></div>
        <div><span>Prędkość <i>v</i></span><strong class="mono" data-el="vv">3,0 m/s</strong></div>
        <div><span>Dośrodkowe <i>a</i><sub>d</sub></span><strong class="mono" data-el="vad">4,50 m/s²</strong></div>
        <div><span>Styczne <i>a</i><sub>s</sub></span><strong class="mono" data-el="vas">0,00 m/s²</strong></div>
        <div><span>Wypadkowe |<i>a</i>|</span><strong class="mono" data-el="va">4,50 m/s²</strong></div>
      </div>
    </article>`;

  const q = sel => root.querySelector(`[data-el="${sel}"]`);
  const circC = q("circ"), slider = q("slider"), playBtn = q("play");
  const cmBtns = [...root.querySelectorAll("[data-cm]")];
  const r = 2.0;
  let mode = "uni", v = 3.0, theta = 0.6, playing = true, raf = 0;

  function draw() {
    const p = simPalette();
    const as = mode === "uni" ? 0 : mode === "acc" ? 2.2 : -2.2;
    const ad = (v * v) / r;
    const aTot = Math.hypot(ad, as);

    cmBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cm === mode)));
    q("vread").textContent = `v = ${fmtPl(v, 1)} m/s`;
    q("vv").textContent = `${fmtPl(v, 1)} m/s`;
    q("vad").textContent = `${fmtPl(ad, 2)} m/s²`;
    q("vas").textContent = `${as < 0 ? "−" : as > 0 ? "+" : ""}${fmtPl(Math.abs(as), 2)} m/s²`;
    q("va").textContent = `${fmtPl(aTot, 2)} m/s²`;
    q("ctag").textContent = mode === "uni" ? "a = ad ⊥ v" : mode === "acc" ? "a wyprzedza normalną" : "a odchylone przeciwnie do zwrotu ruchu";

    const fc = fitCanvas(circC, 225);
    if (!fc) return;
    const { ctx, w, h } = fc;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = p.surface; ctx.fillRect(0, 0, w, h);

    const cx = w * 0.45, cy = h * 0.5, R = Math.min(80, h * 0.36);
    ctx.strokeStyle = p.borderStrong; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fillStyle = p.ink; ctx.fill();

    const ux = Math.cos(theta), uy = -Math.sin(theta);
    const tx = -Math.sin(theta), ty = -Math.cos(theta);
    const px = cx + ux * R, py = cy + uy * R;

    ctx.save(); ctx.strokeStyle = p.subtle; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke(); ctx.restore();

    const vLen = v * 11;
    const aScale = 6.2;
    const adLen = Math.min(72, ad * aScale);
    const asLen = as * aScale * 2.2;

    drawArrow(ctx, px, py, px + tx * vLen, py + ty * vLen, p.cke, 2.4);
    drawArrow(ctx, px, py, px - ux * adLen, py - uy * adLen, p.own, 2.4);
    if (Math.abs(as) > 0.1) {
      drawArrow(ctx, px, py, px + tx * asLen, py + ty * asLen, p.work, 2.2);
      drawArrow(ctx, px, py, px - ux * adLen + tx * asLen, py - uy * adLen + ty * asLen, p.heat, 2.2, [4, 3]);
    }
    ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fillStyle = p.ink; ctx.fill();

    const lx = Math.max(cx + R + 32, w * 0.69);
    if (lx + 90 < w) {
      ctx.font = "600 12px sans-serif"; ctx.textAlign = "left";
      ctx.fillStyle = p.cke; ctx.fillText("v — prędkość styczna", lx, 62);
      ctx.fillStyle = p.own; ctx.fillText("ad — dośrodkowe", lx, 86);
      ctx.fillStyle = p.work; ctx.fillText("as — styczne", lx, 110);
      ctx.fillStyle = p.heat; ctx.fillText("a — wypadkowe", lx, 134);
    }
  }

  const view = attachViewModeSwitch(root, {
    playBtn,
    onMode: (modeName) => {
      if (modeName === "static") { playing = false; playBtn.textContent = "Odtwórz"; }
      else { playing = true; playBtn.textContent = "Pauza"; }
      draw();
    }
  });

  function loop() {
    if (!view.isStatic()) {
      if (playing) {
        theta = (theta + v * 0.011) % (Math.PI * 2);
      }
      draw();
    }
    raf = requestAnimationFrame(loop);
  }

  slider.addEventListener("input", () => { v = Number(slider.value); draw(); });
  playBtn.addEventListener("click", () => { playing = !playing; playBtn.textContent = playing ? "Pauza" : "Odtwórz"; draw(); });
  cmBtns.forEach(b => b.addEventListener("click", () => { mode = b.dataset.cm; draw(); }));

  draw();
  raf = requestAnimationFrame(loop);
  return { stop: () => cancelAnimationFrame(raf), redraw: draw };
}

/* =====================================================================
   8. BRYŁA SZTYWNA · TEMAT 1: Moment siły M = r·F·sin(α)
   ===================================================================== */
function mountTorqueSim(root) {
  root.innerHTML = `
    <article class="sim-card">
      <div class="sim-head">
        <div>
          <p class="sim-kicker">Symulacja B1 · Statyka i moment siły</p>
          <h3 class="sim-title">Dźwignia: ramię siły <i>d</i> = <i>r</i> sin <i>α</i> lub składowa prostopadła <i>F</i><sub>⊥</sub></h3>
        </div>
        <div class="sim-seg" role="group" aria-label="Metoda interpretacji">
          <button type="button" data-tm="arm" aria-pressed="true">Ramię d = r sin α</button>
          <button type="button" data-tm="comp" aria-pressed="false">Składowa F<sub>⊥</sub> = F sin α</button>
        </div>
      </div>
      <div class="sim-pane">
        <div class="sim-pane-head"><strong>Belka na osi obrotu <i>O</i> (siła <i>F</i> = 20 N)</strong><span class="mono" data-el="ttag">M = 13,9 N·m</span></div>
        <canvas class="sim-canvas" data-el="lever" aria-label="Interaktywna dźwignia z kątem działania siły i ramieniem d"></canvas>
      </div>
      <div class="sim-controls">
        <label class="sim-range-wrap">
          <span class="mono" data-el="aread">α = 60°</span>
          <input type="range" min="0" max="180" value="60" step="5" data-el="ang">
        </label>
        <label class="sim-range-wrap">
          <span class="mono" data-el="rread">r = 0,80 m</span>
          <input type="range" min="0.20" max="1.00" value="0.80" step="0.05" data-el="rad">
        </label>
        <span class="sim-hint">Przy α = 0° lub 180° kierunek siły przechodzi przez oś O (<i>M</i> = 0)</span>
      </div>
      <div class="sim-telemetry">
        <div><span>Ramię wodzące <i>r</i></span><strong class="mono" data-el="vr">0,80 m</strong></div>
        <div><span>Kąt <i>α</i></span><strong class="mono" data-el="va">60°</strong></div>
        <div><span>Ramię siły <i>d</i></span><strong class="mono" data-el="vd">0,69 m</strong></div>
        <div><span>Składowa <i>F</i><sub>⊥</sub></span><strong class="mono" data-el="vf">17,3 N</strong></div>
        <div><span>Moment <i>M</i></span><strong class="mono" data-el="vm">13,9 N·m</strong></div>
      </div>
    </article>`;

  const q = sel => root.querySelector(`[data-el="${sel}"]`);
  const levC = q("lever"), angS = q("ang"), radS = q("rad");
  const tmBtns = [...root.querySelectorAll("[data-tm]")];
  const F = 20;
  let alpha = 60, r = 0.8, view = "arm";

  function draw() {
    const p = simPalette();
    const rad = (alpha * Math.PI) / 180;
    const s = Math.sin(rad), d = r * s, fPerp = F * s, M = r * F * s;

    tmBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tm === view)));
    q("aread").textContent = `α = ${alpha}°`;
    q("rread").textContent = `r = ${fmtPl(r, 2)} m`;
    q("vr").textContent = `${fmtPl(r, 2)} m`;
    q("va").textContent = `${alpha}°`;
    q("vd").textContent = `${fmtPl(d, 2)} m`;
    q("vf").textContent = `${fmtPl(fPerp, 1)} N`;
    q("vm").textContent = `${fmtPl(M, 1)} N·m`;
    q("ttag").textContent = M < 0.05 ? "Linia działania siły przechodzi przez O · M = 0" : `M = ${fmtPl(M, 1)} N·m`;

    const fl = fitCanvas(levC, 225);
    if (!fl) return;
    const { ctx, w, h } = fl;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = p.surface; ctx.fillRect(0, 0, w, h);

    const ox = w * 0.28, oy = h * 0.56, barLen = Math.min(220, w * 0.42);
    const ax = ox + r * barLen, ay = oy;

    ctx.fillStyle = p.plate; ctx.fillRect(ox - 8, oy - 7, barLen + 16, 14);
    ctx.strokeStyle = p.ink; ctx.lineWidth = 1.6; ctx.strokeRect(ox - 8, oy - 7, barLen + 16, 14);

    ctx.beginPath(); ctx.arc(ox, oy, 5.5, 0, Math.PI * 2); ctx.fillStyle = p.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(ax, ay, 4.5, 0, Math.PI * 2); ctx.fillStyle = p.heat; ctx.fill();
    ctx.font = "600 13px sans-serif"; ctx.fillStyle = p.ink;
    ctx.fillText("O", ox - 18, oy + 4);
    ctx.fillText("A", ax + 6, oy + 20);

    const fLen = 76;
    const fx = Math.cos(rad), fy = -Math.sin(rad);
    const tipX = ax + fx * fLen, tipY = ay + fy * fLen;

    ctx.save(); ctx.strokeStyle = p.subtle; ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ax - fx * 150, ay - fy * 150);
    ctx.lineTo(ax + fx * 120, ay + fy * 120);
    ctx.stroke(); ctx.restore();

    if (view === "arm" && s > 0.05) {
      const proj = (ox - ax) * fx + (oy - ay) * fy;
      const hx = ax + proj * fx, hy = ay + proj * fy;
      ctx.strokeStyle = p.own; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.beginPath(); ctx.arc(hx, hy, 3.5, 0, Math.PI * 2); ctx.fillStyle = p.own; ctx.fill();
      ctx.fillStyle = p.own; ctx.font = "italic 14px Georgia,serif";
      ctx.fillText("d", (ox + hx) / 2 - 12, (oy + hy) / 2 - 4);
    } else if (view === "comp" && s > 0.05) {
      drawArrow(ctx, ax, ay, ax, tipY, p.own, 2.2, [4, 3]);
      drawArrow(ctx, ax, ay, tipX, ay, p.cke, 1.8, [4, 3]);
      ctx.fillStyle = p.own; ctx.font = "italic 13px Georgia,serif";
      ctx.fillText("F⊥", ax - 24, (ay + tipY) / 2);
    }

    drawArrow(ctx, ax, ay, tipX, tipY, p.heat, 2.8);
    ctx.fillStyle = p.heat; ctx.font = "italic 14px Georgia,serif";
    ctx.fillText("F", tipX + 6, tipY - 4);

    if (M > 0.2) {
      ctx.strokeStyle = p.cke; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ox, oy, 26, -0.5, -2.3, true); ctx.stroke();
    }
  }

  const head = root.querySelector(".sim-head");
  const playBtn = document.createElement("button");
  playBtn.type = "button"; playBtn.className = "quiet sim-play"; playBtn.dataset.el = "play"; playBtn.textContent = "Pauza";
  let playing = true, dir = 1, elapsed = 0, lastTs = null, raf = 0;
  const modeSwitch = attachViewModeSwitch(root, {
    playBtn,
    onMode: (modeName) => {
      playing = modeName !== "static"; playBtn.textContent = playing ? "Pauza" : "Odtwórz";
      draw();
    }
  });
  head.querySelector(".sim-head-actions").appendChild(playBtn);
  playBtn.addEventListener("click", () => { playing = !playing; playBtn.textContent = playing ? "Pauza" : "Odtwórz"; });

  function loop(ts) {
    elapsed += lastTs === null ? 0 : Math.min(0.1, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!modeSwitch.isStatic() && playing && elapsed >= 0.12) {
      elapsed = 0;
      if (alpha >= 180) dir = -1; else if (alpha <= 0) dir = 1;
      alpha += 5 * dir;
      angS.value = String(alpha);
      draw();
    }
    raf = requestAnimationFrame(loop);
  }

  angS.addEventListener("input", () => { playing = false; playBtn.textContent = "Odtwórz"; alpha = Number(angS.value); draw(); });
  radS.addEventListener("input", () => { r = Number(radS.value); draw(); });
  tmBtns.forEach(b => b.addEventListener("click", () => { view = b.dataset.tm; draw(); }));

  draw();
  raf = requestAnimationFrame(loop);
  return { stop: () => cancelAnimationFrame(raf), redraw: draw };
}

function mountInterferenceSim(root) {
  root.innerHTML = `
    <article class="sim-card sim-ciechanowski">
      <div class="sim-head">
        <div>
          <p class="sim-kicker">Doświadczenie · Fale i optyka</p>
          <h3 class="sim-title">Prążki za dwiema szczelinami (schemat i ekran)</h3>
        </div>
        <div class="sim-head-actions">
          <div class="sim-mode-switch" role="group" aria-label="Tryb wizualizacji">
            <button type="button" data-view="anim" aria-pressed="true">Animacja</button>
            <button type="button" data-view="static" aria-pressed="false">Statyczna</button>
          </div>
          <button type="button" class="quiet sim-play" data-action="play">Pauza</button>
          <button type="button" class="quiet sim-play" data-reset>Ustawienia początkowe</button>
        </div>
      </div>
      <div class="sim-pane">
        <canvas class="sim-canvas" role="img" aria-label="Wykres względnego natężenia, schemat dwóch szczelin oraz jasne prążki na ekranie"></canvas>
      </div>
      <div class="sim-controls">
        <label class="sim-range-wrap">
          <span>Długość fali <i>λ</i> <b class="mono" data-value="wave" aria-hidden="true"></b></span>
          <input type="range" min="400" max="700" step="10" value="600" data-param="wave">
        </label>
        <label class="sim-range-wrap">
          <span>Rozstaw szczelin <i>d</i> <b class="mono" data-value="gap" aria-hidden="true"></b></span>
          <input type="range" min="150" max="450" step="25" value="300" data-param="gap">
        </label>
        <label class="sim-range-wrap">
          <span>Odległość ekranu <i>L</i> <b class="mono" data-value="distance" aria-hidden="true"></b></span>
          <input type="range" min="0.75" max="1.5" step="0.05" value="1" data-param="distance">
        </label>
        <label class="sim-range-wrap">
          <span>Punkt pomiaru <i>y</i> <b class="mono" data-value="position" aria-hidden="true"></b></span>
          <input type="range" min="-10" max="10" step="0.1" value="2" data-param="position">
        </label>
      </div>
      <div class="sim-telemetry">
        <div><span>Różnica dróg <i>Δr</i></span><strong class="mono" data-result="path"></strong></div>
        <div><span>Różnica dróg / <i>λ</i></span><strong class="mono" data-result="phase"></strong></div>
        <div><span>Natężenie <i>I</i> / <i>I</i><sub>max</sub></span><strong class="mono" data-result="light"></strong></div>
        <div><span>Odstęp prążków ≈ <i>Lλ</i> / <i>d</i></span><strong class="mono" data-result="spacing"></strong></div>
      </div>
      <p class="sim-hint">Dwie wąskie szczeliny S<sub>1</sub>, S<sub>2</sub> są oświetlone zgodnie w fazie. Barwa fal i prążków odpowiada długości fali <i>λ</i>. Wykres pomija obwiednię dyfrakcyjną — zmień rozstaw szczelin lub długość fali i porównaj różnicę dróg <i>Δr</i> oraz rozstaw maksimów.</p>
    </article>`;

  const canvas = root.querySelector("canvas");
  const parameters = [...root.querySelectorAll("[data-param]")];
  const parameterOutputs = [...root.querySelectorAll("[data-value]")];
  const resultOutputs = [...root.querySelectorAll("[data-result]")];
  const viewBtns = [...root.querySelectorAll("[data-view]")];
  const playBtn = root.querySelector('[data-action="play"]');
  const labels = [[0, "nm"], [0, "\u00B5m"], [2, "m"], [1, "mm"]];

  let viewMode = "anim";
  let playing = true;
  let clock = 0;
  let rafId = 0;
  let lastTs = null;
  let stopped = false;

  function syncPlayUI() {
    viewBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === viewMode)));
    if (playBtn) {
      const isAnim = viewMode === "anim";
      playBtn.disabled = !isAnim;
      playBtn.setAttribute("aria-pressed", String(isAnim && !playing));
      playBtn.textContent = playing ? "Pauza" : "Wznów";
    }
  }

  function wavelengthRGB(nm) {
    let r = 0, g = 0, b = 0;
    if (nm >= 380 && nm < 440) {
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
    const factor = nm < 420 ? 0.55 + 0.45 * (nm - 380) / 40 : nm > 660 ? 0.75 + 0.25 * (700 - nm) / 40 : 1;
    const toC = (v) => Math.round(255 * Math.pow(Math.max(0, v) * factor, 0.85));
    return [toC(r), toC(g), toC(b)];
  }

  function drawGeometryPanel(ctx, x0, y0, pw, ph, state, th) {
    const [rCol, gCol, bCol] = wavelengthRGB(state.waveNm);
    const waveCol = `rgb(${rCol}, ${gCol}, ${bCol})`;
    const waveSoft = `rgba(${rCol}, ${gCol}, ${bCol}, ${th.isDark ? 0.28 : 0.24})`;

    ctx.save();
    ctx.fillStyle = th.inkMuted;
    ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("SCHEMAT DWÓCH SZCZELIN I RÓŻNICA DRÓG \u0394r", x0 + 6, y0 + 16);

    const xWaveStart = x0 + 14;
    const xSlit = x0 + 54;
    const xScreen = x0 + 145 + ((state.distance - 0.75) / 0.75) * (pw - 175);
    const topBox = y0 + 30;
    const botBox = y0 + ph - 26;
    const midY = (topBox + botBox) * 0.5;
    const slitSep = 20 + ((state.gapUm - 150) / 300) * 26;
    const s1y = midY - slitSep * 0.5;
    const s2y = midY + slitSep * 0.5;
    const eySpan = botBox - topBox - 16;
    const py = midY - (state.positionMm / 10) * (eySpan * 0.5);

    // Obszar propagacji fal (przycięty do wnętrza panelu między przesłoną a ekranem)
    const lambdaPx = 11 + ((state.waveNm - 400) / 300) * 11;
    const phaseShift = viewMode === "anim" ? (clock * 1.45) % 1 : 0.35;

    ctx.save();
    ctx.beginPath();
    ctx.rect(xWaveStart, topBox, xScreen - xWaveStart, botBox - topBox);
    ctx.clip();

    // Fale płaskie przed szczelinami
    ctx.strokeStyle = waveSoft;
    ctx.lineWidth = 1.6;
    for (let x = xSlit - phaseShift * lambdaPx; x >= xWaveStart - lambdaPx; x -= lambdaPx) {
      ctx.beginPath();
      ctx.moveTo(x, topBox + 6);
      ctx.lineTo(x, botBox - 6);
      ctx.stroke();
    }

    // Fale kuliste za szczelinami S1 i S2
    ctx.beginPath();
    ctx.rect(xSlit, topBox, xScreen - xSlit, botBox - topBox);
    ctx.clip();
    const maxR = Math.hypot(xScreen - xSlit, eySpan);
    ctx.lineWidth = 1.4;
    for (let rad = phaseShift * lambdaPx; rad <= maxR; rad += lambdaPx) {
      if (rad < 2) continue;
      ctx.beginPath();
      ctx.arc(xSlit, s1y, rad, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(xSlit, s2y, rad, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();
    }
    ctx.restore();

    // Oś główna (przerywana)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = th.lineSep;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xWaveStart, midY);
    ctx.lineTo(xScreen, midY);
    ctx.stroke();
    ctx.restore();

    // Przesłona z dwiema szczelinami S1 i S2
    ctx.strokeStyle = th.inkMain;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(xSlit, topBox); ctx.lineTo(xSlit, s1y - 4);
    ctx.moveTo(xSlit, s1y + 4); ctx.lineTo(xSlit, s2y - 4);
    ctx.moveTo(xSlit, s2y + 4); ctx.lineTo(xSlit, botBox);
    ctx.stroke();

    ctx.fillStyle = th.inkMain;
    ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("S\u2081", xSlit - 6, s1y + 3);
    ctx.fillText("S\u2082", xSlit - 6, s2y + 3);

    // Ekran obserwacji po prawej
    ctx.strokeStyle = th.inkSubtle;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(xScreen, topBox);
    ctx.lineTo(xScreen, botBox);
    ctx.stroke();

    // Promienie do punktu pomiaru P(y)
    ctx.strokeStyle = th.inkMain;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(xSlit, s1y); ctx.lineTo(xScreen, py);
    ctx.moveTo(xSlit, s2y); ctx.lineTo(xScreen, py);
    ctx.stroke();

    // Geometryczny odcinek Δr na dłuższym promieniu
    if (Math.abs(state.positionMm) >= 0.15) {
      const sNearY = state.positionMm > 0 ? s1y : s2y;
      const sFarY = state.positionMm > 0 ? s2y : s1y;
      const vx = xScreen - xSlit;
      const vy = py - sFarY;
      const len = Math.hypot(vx, vy);
      const ux = vx / len;
      const uy = vy / len;
      const proj = (sNearY - sFarY) * uy;
      const qx = xSlit + ux * Math.max(8, proj);
      const qy = sFarY + uy * Math.max(8, proj);

      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = th.inkMuted;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(xSlit, sNearY);
      ctx.lineTo(qx, qy);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = th.heatCol;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(xSlit, sFarY);
      ctx.lineTo(qx, qy);
      ctx.stroke();

      ctx.fillStyle = th.heatCol;
      ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("\u0394r", xSlit + 6, sFarY + (state.positionMm > 0 ? 13 : -6));
    }

    // Punkt pomiaru P na ekranie
    ctx.beginPath();
    ctx.arc(xScreen, py, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = waveCol;
    ctx.fill();
    ctx.strokeStyle = th.surfaceBg;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = th.inkMain;
    ctx.font = "700 10.5px Segoe UI, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("P", xScreen + 6, py + 3.5);

    // Podpis na dole panelu
    ctx.fillStyle = th.inkMuted;
    ctx.font = "600 10.5px Segoe UI, system-ui, sans-serif";
    ctx.textAlign = "left";
    const statusTxt = state.relI > 0.9 ? "wzmocnienie" : state.relI < 0.1 ? "wygaszenie" : "stan pośredni";
    ctx.fillText(
      `\u0394r = ${fmtPl(state.deltaNm, 0)} nm (${fmtPl(state.deltaOverLambda, 2)}\u03BB) · ${statusTxt}`,
      x0 + 6,
      y0 + ph - 6
    );
    ctx.restore();
  }

  function drawGraphPanel(ctx, x0, y0, pw, ph, state, th) {
    const [rCol, gCol, bCol] = wavelengthRGB(state.waveNm);
    const waveCol = `rgb(${rCol}, ${gCol}, ${bCol})`;

    ctx.save();
    ctx.fillStyle = th.inkMuted;
    ctx.font = "700 11px Segoe UI, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("NATĘŻENIE I / Imax ORAZ OBRAZ NA EKRANIE", x0 + 6, y0 + 16);

    const left = x0 + 36;
    const right = x0 + pw - 16;
    const top = y0 + 32;
    const base = y0 + ph - 82;
    const width = right - left;
    const screenY = base + 30;
    const screenHeight = 24;
    const xAt = (yMm) => left + width * ((yMm + 10) / 20);
    const yAt = (rel) => base - (base - top) * rel;

    drawGrid(ctx, left, top, width, base - top, 4, 2, th.p);

    ctx.font = "10.5px Consolas, monospace";
    ctx.fillStyle = th.inkMuted;
    ctx.textAlign = "right";
    ctx.fillText("1", left - 6, top + 4);
    ctx.fillText("0", left - 6, base + 4);
    ctx.textAlign = "center";
    for (const tick of [-10, -5, 0, 5, 10]) {
      ctx.fillText(String(tick), xAt(tick), base + 14);
    }
    ctx.fillText("y [mm]", (left + right) * 0.5, y0 + ph - 6);

    // Pasek ekranu z barwnymi prążkami od długości fali λ
    ctx.fillStyle = "#0B121B";
    ctx.fillRect(left, screenY, width, screenHeight);

    ctx.beginPath();
    const samples = Math.ceil(width);
    for (let column = 0; column <= samples; column++) {
      const fraction = column / samples;
      const rel = state.intensity(fraction * 20 - 10);
      const x = left + fraction * width;
      const y = yAt(rel);
      if (column === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      if (column < samples) {
        const colW = width / samples + 0.5;
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${(0.95 * rel).toFixed(3)})`;
        ctx.fillRect(x, screenY, colW, screenHeight);
        if (rel > 0.72) {
          ctx.fillStyle = `rgba(255, 255, 255, ${((rel - 0.72) * 1.1).toFixed(3)})`;
          ctx.fillRect(x, screenY + 4, colW, screenHeight - 8);
        }
      }
    }
    ctx.strokeStyle = waveCol;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Delikatne wypełnienie pod krzywą
    ctx.lineTo(right, base);
    ctx.lineTo(left, base);
    ctx.closePath();
    ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${th.isDark ? 0.14 : 0.10})`;
    ctx.fill();

    ctx.strokeStyle = th.lineSep;
    ctx.lineWidth = 1;
    ctx.strokeRect(left, screenY, width, screenHeight);

    // Sonda w punkcie pomiaru y
    const selectedX = xAt(state.positionMm);
    const selectedY = yAt(state.relI);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = th.heatCol;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(selectedX, selectedY);
    ctx.lineTo(selectedX, screenY + screenHeight);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(selectedX, selectedY, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = th.surfaceBg;
    ctx.fill();
    ctx.strokeStyle = th.heatCol;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function draw() {
    if (stopped) return;
    const [waveNm, gapUm, distance, positionMm] = parameters.map((input) => Number(input.value));
    const wave = waveNm * 1e-9;
    const gap = gapUm * 1e-6;
    const pathDifference = (yMm) => {
      const y = yMm * 1e-3;
      return (gap * y) / Math.hypot(distance, y);
    };
    const intensity = (yMm) => Math.cos((Math.PI * pathDifference(yMm)) / wave) ** 2;
    const delta = pathDifference(positionMm);
    const relI = intensity(positionMm);
    const values = [
      `${fmtPl(delta * 1e9, 1)} nm`,
      fmtPl(delta / wave, 2),
      `${fmtPl(100 * relI, 1)}%`,
      `${fmtPl((1000 * distance * wave) / gap, 2)} mm`
    ];
    parameters.forEach((input, index) => {
      const [decimals, unit] = labels[index];
      const display = `${fmtPl(input.value, decimals)} ${unit}`;
      parameterOutputs[index].textContent = display;
      input.setAttribute("aria-valuetext", display);
    });
    resultOutputs.forEach((output, index) => {
      output.textContent = values[index];
    });

    const isDark = document.documentElement.dataset.theme === "antracyt";
    const p = simPalette();
    const th = {
      isDark,
      p,
      surfaceBg: isDark ? "#0D1117" : p.surface,
      inkMain: isDark ? "#E6EDF3" : p.ink,
      inkMuted: isDark ? "#9AA4B2" : p.muted,
      inkSubtle: isDark ? "#6E7681" : p.subtle,
      heatCol: isDark ? "#F07152" : p.heat,
      lineSep: isDark ? "rgba(255,255,255,0.14)" : p.borderStrong
    };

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

    const state = {
      waveNm,
      gapUm,
      distance,
      positionMm,
      deltaNm: delta * 1e9,
      deltaOverLambda: delta / wave,
      relI,
      intensity
    };

    if (stacked) {
      const hTop = h * 0.48;
      drawGeometryPanel(ctx, 8, 8, w - 16, hTop - 8, state, th);
      drawGraphPanel(ctx, 8, hTop + 4, w - 16, h - hTop - 12, state, th);
    } else {
      const wLeft = w * 0.47;
      drawGeometryPanel(ctx, 8, 8, wLeft - 10, h - 16, state, th);
      drawGraphPanel(ctx, wLeft + 4, 8, w - wLeft - 12, h - 16, state, th);
    }
  }

  function tick(ts) {
    if (stopped) return;
    if (lastTs == null) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    if (viewMode === "anim" && playing) {
      clock += dt;
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      viewMode = btn.dataset.view;
      playing = viewMode === "anim";
      syncPlayUI();
      draw();
    });
  });

  if (playBtn) {
    playBtn.addEventListener("click", () => {
      if (viewMode !== "anim") return;
      playing = !playing;
      syncPlayUI();
      draw();
    });
  }

  for (const input of parameters) input.addEventListener("input", draw);
  root.querySelector("[data-reset]").addEventListener("click", () => {
    for (const input of parameters) input.value = input.defaultValue;
    viewMode = "anim";
    playing = true;
    clock = 0;
    syncPlayUI();
    draw();
  });

  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  syncPlayUI();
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

function mountLightClockSim(root) {
  const TAU0 = 6.0;
  const DIAL_SCALE = 15.0;
  root.innerHTML = `
    <article class="sim-card sim-ciechanowski">
      <div class="sim-head">
        <div>
          <p class="sim-kicker">Doświadczenie · Fizyka relatywistyczna</p>
          <h3 class="sim-title">Zegar świetlny</h3>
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
        <canvas class="sim-canvas" role="img" aria-label="Symulacja zegara świetlnego porównująca drogę światła oraz czas własny i czas obserwatora"></canvas>
      </div>
      <div class="sim-controls">
        <label class="sim-range-wrap">
          <span>Prędkość zegara <i>v</i> <b class="mono" data-value="speed" aria-hidden="true"></b></span>
          <input type="range" min="0" max="0.90" step="0.05" value="0.80" data-param="speed">
        </label>
        <label class="sim-range-wrap" data-progress-wrap>
          <span>Chwila pomiaru <i>t</i> <b class="mono" data-value="phase" aria-hidden="true"></b></span>
          <input type="range" min="0" max="100" step="1" value="45" data-param="phase">
        </label>
      </div>
      <div class="sim-presets" role="group" aria-label="Przykłady z lekcji">
        <button type="button" class="sim-preset" data-preset="0" aria-pressed="false">v = 0</button>
        <button type="button" class="sim-preset" data-preset="0.60" aria-pressed="false">v = 0,60c (γ = 1,25)</button>
        <button type="button" class="sim-preset" data-preset="0.80" aria-pressed="true">v = 0,80c (γ = 5/3)</button>
      </div>
      <div class="sim-telemetry">
        <div><span>Czynnik <i>γ</i></span><strong class="mono" data-result="gamma"></strong></div>
        <div><span>Czas własny Δ<i>τ</i></span><strong class="mono" data-result="proper"></strong></div>
        <div><span>Czas obserwatora Δ<i>t</i></span><strong class="mono" data-result="observed"></strong></div>
        <div><span>Stosunek Δ<i>t</i> / Δ<i>τ</i></span><strong class="mono" data-result="ratio"></strong></div>
      </div>
      <p class="sim-hint">W obu układach <span class="sim-ink-heat">impuls światła</span> biegnie z tą samą prędkością c. Ruch zegara w prawo wydłuża <span class="sim-ink-heat">ukośną drogę światła</span>, więc między tymi samymi zdarzeniami mija dłuższy <span class="sim-ink-heat">czas obserwatora Δt</span> niż <span class="sim-ink-blue">czas własny Δτ</span>.</p>
    </article>`;

  const canvas = root.querySelector("canvas");
  const speedInput = root.querySelector('[data-param="speed"]');
  const phaseInput = root.querySelector('[data-param="phase"]');
  const speedOut = root.querySelector('[data-value="speed"]');
  const phaseOut = root.querySelector('[data-value="phase"]');
  const progressWrap = root.querySelector("[data-progress-wrap]");
  const playBtn = root.querySelector('[data-action="play"]');
  const viewBtns = [...root.querySelectorAll("[data-view]")];
  const presetBtns = [...root.querySelectorAll("[data-preset]")];
  const outGamma = root.querySelector('[data-result="gamma"]');
  const outProper = root.querySelector('[data-result="proper"]');
  const outObserved = root.querySelector('[data-result="observed"]');
  const outRatio = root.querySelector('[data-result="ratio"]');

  let viewMode = "anim";
  let playing = true;
  let phase = 0.45;
  let holdTimer = 0;
  let rafId = 0;
  let lastTs = null;
  let stopped = false;

  function drawWatchDial(ctx, cx, cy, r, valueUs, accent, label, p, isDark) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? "#141922" : p.surface;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.2)" : p.borderStrong;
    ctx.stroke();

    // Ticks every 3 us on 15 us scale
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + (r - 4) * Math.cos(a), cy + (r - 4) * Math.sin(a));
      ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
      ctx.strokeStyle = isDark ? "rgba(255,255,255,0.28)" : p.subtle;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const frac = Math.min(1, valueUs / DIAL_SCALE);
    const startA = -Math.PI / 2;
    const endA = startA + frac * Math.PI * 2;
    if (frac > 0.005) {
      ctx.beginPath();
      ctx.arc(cx, cy, r - 6, startA, endA);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + (r - 8) * Math.cos(endA), cy + (r - 8) * Math.sin(endA));
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 2.3, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.font = "600 13px Segoe UI, system-ui, sans-serif";
    ctx.fillStyle = isDark ? "#E6EDF3" : p.ink;
    ctx.textAlign = "left";
    ctx.fillText(label, cx + r + 11, cy + 4.5);
    ctx.restore();
  }

  function drawClockBody(ctx, cx, yTop, yBot, halfW, ghost, p, isDark) {
    ctx.save();
    if (ghost) ctx.globalAlpha = 0.48;
    if (!ghost && !isDark) {
      ctx.fillStyle = "#E9E4DA";
      ctx.beginPath();
      ctx.ellipse(cx, yBot + 12, halfW + 4, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = isDark ? "rgba(255,255,255,0.04)" : "rgba(27,77,110,0.055)";
    ctx.fillRect(cx - halfW + 4, yTop, halfW * 2 - 8, yBot - yTop);
    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.22)" : "rgba(23,22,20,0.24)";
    ctx.lineWidth = 1.1;
    if (ghost) ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(cx - halfW + 4, yTop);
    ctx.lineTo(cx - halfW + 4, yBot);
    ctx.moveTo(cx + halfW - 4, yTop);
    ctx.lineTo(cx + halfW - 4, yBot);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = ghost ? (isDark ? "#6E7681" : p.subtle) : (isDark ? "#D0D7DE" : "#1D3B58");
    ctx.fillRect(cx - halfW, yTop - 5, halfW * 2, 5);
    ctx.fillRect(cx - halfW, yBot, halfW * 2, 5);
    ctx.restore();
  }

  function drawPhoton(ctx, x, y, color, isDark) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? "rgba(240,113,82,0.28)" : "rgba(184,59,36,0.18)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.restore();
  }

  function updateTelemetry() {
    const beta = Number(speedInput.value);
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    const obsTotal = TAU0 * gamma;
    const tObs = (viewMode === "static" ? 1 : phase) * obsTotal;
    const betaStr = `${fmtPl(beta, 2)}c`;
    speedOut.textContent = betaStr;
    speedInput.setAttribute("aria-valuetext", betaStr);

    const tStr = `${fmtPl(tObs, 1)} / ${fmtPl(obsTotal, 1)} μs`;
    phaseOut.textContent = tStr;
    phaseInput.setAttribute("aria-valuetext", `${fmtPl(tObs, 1)} mikrosekundy`);
    phaseInput.value = String(Math.round(phase * 100));

    outGamma.textContent = fmtPl(gamma, 2);
    outProper.textContent = `${fmtPl(TAU0, 1)} μs`;
    outObserved.textContent = `${fmtPl(obsTotal, 1)} μs`;
    outRatio.textContent = fmtPl(gamma, 2);

    presetBtns.forEach(btn => {
      const target = Number(btn.dataset.preset);
      btn.setAttribute("aria-pressed", String(Math.abs(target - beta) < 0.005));
    });
    return { beta, gamma, obsTotal, tObs };
  }

  function draw() {
    if (stopped) return;
    const { beta, gamma, obsTotal, tObs } = updateTelemetry();
    const p = simPalette();
    const isDark = document.documentElement.dataset.theme === "antracyt";
    const mobile = canvas.getBoundingClientRect().width < 500;
    const fitted = fitCanvas(canvas, mobile ? 395 : 295);
    if (!fitted) return;
    const { ctx, w, h } = fitted;

    const surfaceBg = isDark ? "#0D1117" : p.surface;
    const inkMain = isDark ? "#E6EDF3" : p.ink;
    const inkMuted = isDark ? "#8B949E" : p.muted;
    const blueCol = isDark ? "#58A6FF" : p.cke;
    const heatCol = isDark ? "#F07152" : p.heat;
    const lineSep = isDark ? "rgba(255,255,255,0.12)" : p.border;

    ctx.fillStyle = surfaceBg;
    ctx.fillRect(0, 0, w, h);

    const leftZone = mobile
      ? { x0: 14, x1: w - 14, yTop: 44, yBot: 118, dialY: 146 }
      : { x0: 14, x1: w * 0.29, yTop: 62, yBot: 172, dialY: 236 };
    const rightZone = mobile
      ? { x0: 14, x1: w - 14, yTop: 212, yBot: 286, dialY: 356 }
      : { x0: w * 0.31, x1: w - 14, yTop: 62, yBot: 172, dialY: 236 };

    // Separator between frames
    ctx.strokeStyle = lineSep;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (mobile) {
      ctx.moveTo(16, 178);
      ctx.lineTo(w - 16, 178);
    } else {
      ctx.moveTo(w * 0.3, 18);
      ctx.lineTo(w * 0.3, h - 18);
    }
    ctx.stroke();

    const clockH = leftZone.yBot - leftZone.yTop;
    const rightSpan = rightZone.x1 - rightZone.x0 - 70;
    const maxScaleH = beta > 0.01 ? Math.min(clockH, rightSpan / Math.max(2.6, 2 * beta * gamma)) : clockH;
    const useH = Math.round(maxScaleH);
    const yLTop = leftZone.yBot - useH;
    const yLBot = leftZone.yBot;
    const yRTop = rightZone.yBot - useH;
    const yRBot = rightZone.yBot;
    const halfW = mobile ? 20 : 24;

    // Zone titles
    ctx.font = "700 12px Segoe UI, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = blueCol;
    ctx.fillText("UKŁAD ZEGARA (v = 0)", leftZone.x0 + 4, mobile ? 24 : 28);
    ctx.fillStyle = heatCol;
    ctx.fillText(`UKŁAD OBSERWATORA (v = ${fmtPl(beta, 2)}c)`, rightZone.x0 + 4, mobile ? 198 : 28);

    // Left stationary clock
    const cxL = mobile ? w * 0.32 : (leftZone.x0 + leftZone.x1) / 2;
    drawClockBody(ctx, cxL, yLTop, yLBot, halfW, false, p, isDark);

    const tauDone = viewMode === "static" ? TAU0 : Math.min(TAU0, tObs);
    const leftProgress = tauDone / TAU0;
    const yPhotonL = leftProgress <= 0.5
      ? yLBot - 2 * leftProgress * useH
      : yLTop + 2 * (leftProgress - 0.5) * useH;

    // Static or animated trail inside left clock
    ctx.strokeStyle = heatCol;
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (leftProgress <= 0.5) {
      ctx.moveTo(cxL - 4, yLBot);
      ctx.lineTo(cxL - 4, yPhotonL);
      ctx.stroke();
      if (viewMode === "anim") drawPhoton(ctx, cxL - 4, yPhotonL, heatCol, isDark);
    } else {
      ctx.moveTo(cxL - 4, yLBot);
      ctx.lineTo(cxL - 4, yLTop);
      ctx.moveTo(cxL + 4, yLTop);
      ctx.lineTo(cxL + 4, yPhotonL);
      ctx.stroke();
      if (viewMode === "anim") drawPhoton(ctx, cxL + 4, yPhotonL, heatCol, isDark);
    }

    const dialLX = mobile ? w * 0.62 : cxL - 32;
    drawWatchDial(ctx, dialLX, leftZone.dialY, mobile ? 20 : 25, tauDone, blueCol, `${fmtPl(tauDone, 1)} μs`, p, isDark);

    // Right moving clock
    const drift = useH * beta * gamma;
    const centerR = (rightZone.x0 + rightZone.x1) / 2;
    const x1 = centerR - drift;
    const x2 = centerR;
    const x3 = centerR + drift;

    if (viewMode === "static") {
      if (drift > 8) {
        drawClockBody(ctx, x1, yRTop, yRBot, halfW, true, p, isDark);
        drawClockBody(ctx, x3, yRTop, yRBot, halfW, true, p, isDark);
      }
      drawClockBody(ctx, x2, yRTop, yRBot, halfW, false, p, isDark);

      // Geometry triangle
      ctx.save();
      ctx.strokeStyle = inkMuted;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x2, yRTop);
      ctx.lineTo(x2, yRBot);
      ctx.stroke();
      ctx.setLineDash([]);
      if (drift > 14) {
        ctx.strokeRect(x2 - 8, yRBot - 8, 8, 8);
      }
      ctx.restore();

      // Diagonal light path
      ctx.strokeStyle = heatCol;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x1, yRBot);
      ctx.lineTo(x2, yRTop);
      ctx.lineTo(x3, yRBot);
      ctx.stroke();

      if (drift > 14) {
        drawArrow(ctx, x1, yRBot, (x1 + x2) / 2 + 4, (yRBot + yRTop) / 2 - 3, heatCol, 2.6);
        drawArrow(ctx, x2, yRTop, (x2 + x3) / 2 + 4, (yRTop + yRBot) / 2 + 3, heatCol, 2.6);
        drawArrow(ctx, x1, yRBot + 18, x2, yRBot + 18, blueCol, 1.5);
        ctx.font = "600 11.5px Segoe UI, system-ui, sans-serif";
        ctx.fillStyle = blueCol;
        ctx.textAlign = "center";
        ctx.fillText("v·Δt/2", (x1 + x2) / 2, yRBot + 34);
      } else {
        ctx.font = "600 11.5px Segoe UI, system-ui, sans-serif";
        ctx.fillStyle = inkMuted;
        ctx.textAlign = "center";
        ctx.fillText("brak ruchu (v = 0)", x2, yRBot + 24);
      }

      ctx.font = "600 11.5px Segoe UI, system-ui, sans-serif";
      ctx.fillStyle = inkMuted;
      ctx.textAlign = "center";
      ctx.fillText("t = Δt / 2", x2, yRTop - 13);
      if (drift > 44) {
        ctx.fillText("t = 0", x1, yRTop - 13);
        ctx.fillText("t = Δt", x3, yRTop - 13);
      }
    } else {
      // Animation mode: ghost start + moving live clock
      if (drift > 10) {
        drawClockBody(ctx, x1, yRTop, yRBot, halfW, true, p, isDark);
      }
      const xNow = x1 + 2 * drift * phase;
      drawClockBody(ctx, xNow, yRTop, yRBot, halfW, false, p, isDark);

      const yPhotonR = phase <= 0.5
        ? yRBot - 2 * phase * useH
        : yRTop + 2 * (phase - 0.5) * useH;

      // Trail of light path up to current instant
      ctx.strokeStyle = heatCol;
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(x1, yRBot);
      if (phase <= 0.5) {
        ctx.lineTo(xNow, yPhotonR);
      } else {
        ctx.lineTo(x2, yRTop);
        ctx.lineTo(xNow, yPhotonR);
      }
      ctx.stroke();

      // Subtle remaining path guide
      ctx.save();
      ctx.strokeStyle = isDark ? "rgba(240,113,82,0.22)" : "rgba(184,59,36,0.18)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(xNow, yPhotonR);
      if (phase <= 0.5) {
        ctx.lineTo(x2, yRTop);
      }
      ctx.lineTo(x3, yRBot);
      ctx.stroke();
      ctx.restore();

      drawPhoton(ctx, xNow, yPhotonR, heatCol, isDark);

      if (drift > 14) {
        drawArrow(ctx, x1, yRBot + 18, xNow, yRBot + 18, blueCol, 1.5);
      }
    }

    const dialRX = centerR - 36;
    drawWatchDial(ctx, dialRX, rightZone.dialY, mobile ? 20 : 25, tObs, heatCol, `${fmtPl(tObs, 1)} μs`, p, isDark);
  }

  function step(ts) {
    if (stopped || viewMode !== "anim" || !playing) return;
    if (lastTs === null) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    const beta = Number(speedInput.value);
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    if (holdTimer > 0) {
      holdTimer -= dt;
      if (holdTimer <= 0) phase = 0;
    } else {
      // Constant visual cycle rate scaled by gamma so speed c stays physically identical
      phase += dt / (2.4 * gamma);
      if (phase >= 1) {
        phase = 1;
        holdTimer = 0.75;
      }
    }
    draw();
    rafId = requestAnimationFrame(step);
  }

  function syncPlayState() {
    cancelAnimationFrame(rafId);
    lastTs = null;
    playBtn.hidden = viewMode === "static";
    progressWrap.style.opacity = viewMode === "static" ? "0.45" : "1";
    phaseInput.disabled = viewMode === "static";
    playBtn.textContent = playing ? "Pauza" : "Odtwórz";
    if (viewMode === "anim" && playing && !stopped) {
      rafId = requestAnimationFrame(step);
    }
  }

  viewBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      viewMode = btn.dataset.view;
      viewBtns.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      syncPlayState();
      draw();
    });
  });

  playBtn.addEventListener("click", () => {
    playing = !playing;
    if (playing && phase >= 1) {
      phase = 0;
      holdTimer = 0;
    }
    syncPlayState();
    draw();
  });

  speedInput.addEventListener("input", () => {
    draw();
  });

  phaseInput.addEventListener("input", () => {
    playing = false;
    holdTimer = 0;
    phase = Number(phaseInput.value) / 100;
    syncPlayState();
    draw();
  });

  presetBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      speedInput.value = btn.dataset.preset;
      if (viewMode === "anim") {
        phase = 0;
        holdTimer = 0;
        playing = true;
        syncPlayState();
      }
      draw();
    });
  });

  root.querySelector("[data-reset]").addEventListener("click", () => {
    speedInput.value = speedInput.defaultValue;
    phase = 0.45;
    holdTimer = 0;
    viewMode = "anim";
    playing = true;
    viewBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === "anim")));
    syncPlayState();
    draw();
  });

  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  syncPlayState();
  draw();
  return {
    stop: () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
    },
    redraw: draw
  };
}

function mountDecaySim(root) {
  root.innerHTML = `
    <article class="sim-card sim-ciechanowski">
      <div class="sim-head">
        <div>
          <p class="sim-kicker">Doświadczenie · Fizyka jądrowa</p>
          <h3 class="sim-title">Rozpad promieniotwórczy</h3>
        </div>
        <div class="sim-head-actions">
          <div class="sim-mode-switch" role="group" aria-label="Tryb wizualizacji">
            <button type="button" data-view="anim" aria-pressed="true">Animacja</button>
            <button type="button" data-view="static" aria-pressed="false">Statyczna</button>
          </div>
          <button type="button" class="quiet sim-play" data-action="play">Pauza</button>
          <button type="button" class="quiet sim-play" data-resample>Nowa próba</button>
          <button type="button" class="quiet sim-play" data-reset>Od początku</button>
        </div>
      </div>
      <div class="sim-pane">
        <canvas class="sim-canvas" role="img" aria-label="Symulacja losowego rozpadu promieniotwórczego zestawiona z krzywą wartości oczekiwanej"></canvas>
      </div>
      <div class="sim-controls">
        <label class="sim-range-wrap">
          <span>Liczba początkowa <i>N</i><sub>0</sub> <b class="mono" data-value="count" aria-hidden="true"></b></span>
          <input type="range" min="50" max="400" step="50" value="200" data-param="count">
        </label>
        <label class="sim-range-wrap">
          <span>Okres połowiczny <i>T</i><sub>1/2</sub> <b class="mono" data-value="half" aria-hidden="true"></b></span>
          <input type="range" min="1" max="8" step="0.5" value="2" data-param="half">
        </label>
        <label class="sim-range-wrap" data-progress-wrap>
          <span>Chwila pomiaru <i>t</i> <b class="mono" data-value="time" aria-hidden="true"></b></span>
          <input type="range" min="0" max="400" step="5" value="200" data-param="time">
        </label>
      </div>
      <div class="sim-telemetry">
        <div><span>Pozostało <i>N</i>(<i>t</i>)</span><strong class="mono" data-result="remaining"></strong></div>
        <div><span>Oczekiwane w <i>T</i><sub>1/2</sub></span><strong class="mono" data-result="half"></strong></div>
        <div><span>Oczekiwane w 2<i>T</i><sub>1/2</sub></span><strong class="mono" data-result="quarter"></strong></div>
        <div><span>Ułamek <i>N</i> / <i>N</i><sub>0</sub></span><strong class="mono" data-result="fraction"></strong></div>
      </div>
      <p class="sim-hint">Każde jądro rozpada się losowo. <span class="sim-ink-heat">Pojedyncza próba losowa</span> schodzi skokowo wokół <span class="sim-ink-blue">krzywej oczekiwanej N<sub>0</sub>·2<sup>−t/T</sup></span>. Zmień liczbę jąder i porównaj rozrzut wyników.</p>
    </article>`;

  const canvas = root.querySelector("canvas");
  const countInput = root.querySelector('[data-param="count"]');
  const halfInput = root.querySelector('[data-param="half"]');
  const timeInput = root.querySelector('[data-param="time"]');
  const countOut = root.querySelector('[data-value="count"]');
  const halfOut = root.querySelector('[data-value="half"]');
  const timeOut = root.querySelector('[data-value="time"]');
  const progressWrap = root.querySelector("[data-progress-wrap]");
  const playBtn = root.querySelector('[data-action="play"]');
  const viewBtns = [...root.querySelectorAll("[data-view]")];
  const outRemaining = root.querySelector('[data-result="remaining"]');
  const outHalf = root.querySelector('[data-result="half"]');
  const outQuarter = root.querySelector('[data-result="quarter"]');
  const outFraction = root.querySelector('[data-result="fraction"]');

  let viewMode = "anim";
  let playing = true;
  let tauRatio = 2.0; // t / T_1/2 in [0, 4]
  let holdTimer = 0;
  let rafId = 0;
  let lastTs = null;
  let stopped = false;

  function makeSample(n) {
    const times = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      times[i] = -Math.log(1 - Math.random() * 0.999999) / Math.LN2;
    }
    const sorted = Array.from(times).sort((a, b) => a - b);
    return { grid: times, sorted };
  }

  let currentSample = makeSample(Number(countInput.value));
  let history = [];

  function countAlive(sorted, ratio) {
    let lo = 0, hi = sorted.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (sorted[mid] <= ratio) lo = mid + 1;
      else hi = mid;
    }
    return sorted.length - lo;
  }

  function updateTelemetry() {
    const n0 = Number(countInput.value);
    const halfLife = Number(halfInput.value);
    const ratio = viewMode === "static" ? 4.0 : tauRatio;
    const probeRatio = viewMode === "static" ? 2.0 : tauRatio;
    const alive = countAlive(currentSample.sorted, probeRatio);

    countOut.textContent = String(n0);
    countInput.setAttribute("aria-valuetext", `${n0} jąder`);
    halfOut.textContent = `${fmtPl(halfLife, 1)} s`;
    halfInput.setAttribute("aria-valuetext", `${fmtPl(halfLife, 1)} sekundy`);
    timeOut.textContent = `${fmtPl(probeRatio * halfLife, 1)} s`;
    timeInput.setAttribute("aria-valuetext", `${fmtPl(probeRatio, 2)} okresu połowicznego`);
    timeInput.value = String(Math.round(probeRatio * 100));

    outRemaining.textContent = String(alive);
    outHalf.textContent = fmtPl(n0 / 2, 0);
    outQuarter.textContent = fmtPl(n0 / 4, 0);
    outFraction.textContent = `${fmtPl(100 * alive / n0, 1)}%`;

    return { n0, halfLife, ratio, probeRatio, alive };
  }

  function draw() {
    if (stopped) return;
    const { n0, halfLife, ratio, probeRatio } = updateTelemetry();
    const p = simPalette();
    const isDark = document.documentElement.dataset.theme === "antracyt";
    const mobile = canvas.getBoundingClientRect().width < 520;
    const fitted = fitCanvas(canvas, mobile ? 410 : 300);
    if (!fitted) return;
    const { ctx, w, h } = fitted;

    const surfaceBg = isDark ? "#0D1117" : p.surface;
    const inkMain = isDark ? "#E6EDF3" : p.ink;
    const inkMuted = isDark ? "#8B949E" : p.muted;
    const blueCol = isDark ? "#58A6FF" : p.cke;
    const heatCol = isDark ? "#F07152" : p.heat;
    const ghostCol = isDark ? "rgba(255,255,255,0.12)" : "rgba(23,22,20,0.12)";
    const sepCol = isDark ? "rgba(255,255,255,0.12)" : p.border;

    ctx.fillStyle = surfaceBg;
    ctx.fillRect(0, 0, w, h);

    // Separator
    ctx.strokeStyle = sepCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (mobile) {
      ctx.moveTo(14, 174);
      ctx.lineTo(w - 14, 174);
    } else {
      ctx.moveTo(w * 0.36, 16);
      ctx.lineTo(w * 0.36, h - 16);
    }
    ctx.stroke();

    // Zone 1: Nuclei grid
    const gx0 = 14, gy0 = 36;
    const gw = mobile ? w - 28 : w * 0.34 - 20;
    const gh = mobile ? 128 : h - 56;
    ctx.font = "700 12px Segoe UI, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = blueCol;
    ctx.fillText(`PRÓBKA (${n0} JĄDER)`, gx0, 22);

    const aspect = gw / Math.max(40, gh);
    const cols = Math.max(5, Math.round(Math.sqrt(n0 * aspect)));
    const rows = Math.ceil(n0 / cols);
    const cellW = gw / cols;
    const cellH = gh / rows;
    const radius = Math.max(2.1, Math.min(7.5, Math.min(cellW, cellH) * 0.34));

    for (let i = 0; i < n0; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = gx0 + (col + 0.5) * cellW;
      const cy = gy0 + (row + 0.5) * cellH;
      const decayT = currentSample.grid[i];
      const alive = decayT > probeRatio;
      const fresh = !alive && (probeRatio - decayT) < 0.09;

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      if (alive) {
        ctx.fillStyle = blueCol;
        ctx.fill();
      } else if (fresh) {
        ctx.fillStyle = heatCol;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, radius + 2.5, 0, Math.PI * 2);
        ctx.strokeStyle = heatCol;
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        ctx.strokeStyle = ghostCol;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Zone 2: N(t) curve
    const px0 = mobile ? 46 : w * 0.39 + 34;
    const px1 = w - 22;
    const py0 = mobile ? 210 : 38;
    const py1 = h - 38;
    const pw = px1 - px0;
    const ph = py1 - py0;

    ctx.font = "700 12px Segoe UI, system-ui, sans-serif";
    ctx.fillStyle = heatCol;
    ctx.textAlign = "left";
    ctx.fillText("KRZYWA ZANIKU N(t)", px0, mobile ? 194 : 22);

    const xAt = r => px0 + (r / 4) * pw;
    const yAt = n => py1 - (n / n0) * ph;

    // Subtle gridlines and labels
    ctx.font = "11px Segoe UI, system-ui, sans-serif";
    for (const frac of [0, 0.25, 0.5, 1]) {
      const yy = yAt(n0 * frac);
      ctx.strokeStyle = isDark ? "rgba(255,255,255,0.06)" : "rgba(23,22,20,0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px0, yy);
      ctx.lineTo(px1, yy);
      ctx.stroke();
      ctx.fillStyle = inkMuted;
      ctx.textAlign = "right";
      ctx.fillText(String(Math.round(n0 * frac)), px0 - 6, yy + 3.5);
    }
    for (let k = 0; k <= 4; k++) {
      const xx = xAt(k);
      ctx.strokeStyle = isDark ? "rgba(255,255,255,0.06)" : "rgba(23,22,20,0.06)";
      ctx.beginPath();
      ctx.moveTo(xx, py0);
      ctx.lineTo(xx, py1);
      ctx.stroke();
      ctx.fillStyle = inkMuted;
      ctx.textAlign = "center";
      ctx.fillText(k === 0 ? "0" : `${fmtPl(k * halfLife, 0)} s`, xx, py1 + 16);
    }
    ctx.fillStyle = inkMuted;
    ctx.textAlign = "right";
    ctx.fillText("t [s]", px1, py1 + 30);

    // Axes
    ctx.strokeStyle = inkMain;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(px0, py0 - 6);
    ctx.lineTo(px0, py1);
    ctx.lineTo(px1 + 6, py1);
    ctx.stroke();

    // History traces (previous runs)
    history.forEach(prev => {
      if (prev.length !== n0) return;
      ctx.save();
      ctx.strokeStyle = isDark ? "rgba(240,113,82,0.22)" : "rgba(184,59,36,0.2)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      let prevY = yAt(n0);
      ctx.moveTo(px0, prevY);
      for (let i = 0; i < prev.length; i++) {
        if (prev[i] > 4) break;
        const xx = xAt(prev[i]);
        ctx.lineTo(xx, prevY);
        prevY = yAt(n0 - i - 1);
        ctx.lineTo(xx, prevY);
      }
      ctx.lineTo(px1, prevY);
      ctx.stroke();
      ctx.restore();
    });

    // Expected smooth curve
    ctx.save();
    ctx.strokeStyle = blueCol;
    ctx.lineWidth = 1.9;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    for (let s = 0; s <= 80; s++) {
      const rr = (s / 80) * 4;
      const xx = xAt(rr);
      const yy = yAt(n0 * Math.pow(2, -rr));
      if (s === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
    ctx.restore();

    // Expected marks at T_1/2 and 2T_1/2
    for (const k of [1, 2]) {
      const mx = xAt(k);
      const my = yAt(n0 * Math.pow(2, -k));
      ctx.beginPath();
      ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = blueCol;
      ctx.fill();
    }

    // Current random Monte Carlo stepped path up to `ratio`
    ctx.save();
    ctx.strokeStyle = heatCol;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    let curY = yAt(n0);
    ctx.moveTo(px0, curY);
    const sorted = currentSample.sorted;
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] > ratio) break;
      const xx = xAt(sorted[i]);
      ctx.lineTo(xx, curY);
      curY = yAt(n0 - i - 1);
      ctx.lineTo(xx, curY);
    }
    ctx.lineTo(xAt(ratio), curY);
    ctx.stroke();
    ctx.restore();

    // Current probe vertical line + dot
    const pxProbe = xAt(probeRatio);
    const pyProbe = yAt(countAlive(sorted, probeRatio));
    ctx.save();
    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.28)" : "rgba(23,22,20,0.28)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(pxProbe, py0);
    ctx.lineTo(pxProbe, py1);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(pxProbe, pyProbe, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = surfaceBg;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = heatCol;
    ctx.stroke();
  }

  function step(ts) {
    if (stopped || viewMode !== "anim" || !playing) return;
    if (lastTs === null) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (holdTimer > 0) {
      holdTimer -= dt;
      if (holdTimer <= 0) tauRatio = 0;
    } else {
      tauRatio += dt * 0.72;
      if (tauRatio >= 4.0) {
        tauRatio = 4.0;
        holdTimer = 0.9;
      }
    }
    draw();
    rafId = requestAnimationFrame(step);
  }

  function syncPlayState() {
    cancelAnimationFrame(rafId);
    lastTs = null;
    playBtn.hidden = viewMode === "static";
    progressWrap.style.opacity = viewMode === "static" ? "0.45" : "1";
    timeInput.disabled = viewMode === "static";
    playBtn.textContent = playing ? "Pauza" : "Odtwórz";
    if (viewMode === "anim" && playing && !stopped) {
      rafId = requestAnimationFrame(step);
    }
  }

  viewBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      viewMode = btn.dataset.view;
      viewBtns.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      syncPlayState();
      draw();
    });
  });

  playBtn.addEventListener("click", () => {
    playing = !playing;
    if (playing && tauRatio >= 4.0) {
      tauRatio = 0;
      holdTimer = 0;
    }
    syncPlayState();
    draw();
  });

  countInput.addEventListener("input", () => {
    history = [];
    currentSample = makeSample(Number(countInput.value));
    draw();
  });

  halfInput.addEventListener("input", () => {
    draw();
  });

  timeInput.addEventListener("input", () => {
    playing = false;
    holdTimer = 0;
    tauRatio = Number(timeInput.value) / 100;
    syncPlayState();
    draw();
  });

  root.querySelector("[data-resample]").addEventListener("click", () => {
    history = [...history.slice(-2), currentSample.sorted];
    currentSample = makeSample(Number(countInput.value));
    if (viewMode === "anim") {
      tauRatio = 0;
      holdTimer = 0;
      playing = true;
      syncPlayState();
    }
    draw();
  });

  root.querySelector("[data-reset]").addEventListener("click", () => {
    countInput.value = countInput.defaultValue;
    halfInput.value = halfInput.defaultValue;
    history = [];
    currentSample = makeSample(Number(countInput.value));
    tauRatio = 2.0;
    holdTimer = 0;
    viewMode = "anim";
    playing = true;
    viewBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === "anim")));
    syncPlayState();
    draw();
  });

  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  syncPlayState();
  draw();
  return {
    stop: () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
    },
    redraw: draw
  };
}

const SIMS = {
  "01": mountMeltingSim,
  "02": mountPistonSim,
  "03": FizCourseSims4.mountGasLawsSim,
  "04": mountEngineSim,
  W01: FizCourseSims5.mountMotionGraphsSim,
  M1: mountProjectileSim,
  M2: FizCourseSims2.mountInclinedPlaneSim,
  M3: mountCircleSim,
  B1: mountTorqueSim,
  B2: FizCourseSims5.mountRotationalKinematicsSim,
  B3: mountRollingSim,
  G2: mountKeplerSim,
  G3: FizCourseSims5.mountHubbleExpansionSim,
  W02: FizCourseSims.mountUncertaintySim,
  MG01: FizCourseSims4.mountMagSourcesSim,
  MG02: FizMG.mountLorentz,
  MG03: FizMG.mountInduction,
  M4: FizCourseSims.mountCollisionSim,
  M5: FizCourseSims3.mountBuoyancySim,
  G1: FizCourseSims3.mountOrbitSim,
  D1: FizCourseSims5.mountHarmonicForceSim,
  D2: FizCourseSims.mountOscillatorSim,
  D3: FizCourseSims4.mountOscillatorEnergySim,
  E1: FizCourseSims4.mountCoulombFieldSim,
  E2: FizCourseSims5.mountCapacitorInductionSim,
  E3: FizCourseSims.mountElectricFieldSim,
  P1: FizCourseSims3.mountKirchhoffSim,
  P2: FizCourseSims.mountSourceSim,
  P3: FizCourseSims5.mountDiodeSemiconductorSim,
  P4: FizCourseSims4.mountWireResistanceSim,
  P5: FizCourseSims5.mountElectricMetersSim,
  FO01: FizCourseSims3.mountDopplerSim,
  FO02: FizCourseSims2.mountRefractionSim,
  FO03: mountInterferenceSim,
  FO04: FizCourseSims.mountLensSim,
  FA01: FizCourseSims2.mountBohrSpectrumSim,
  FA02: FizCourseSims.mountPhotoelectricSim,
  FJ01: mountLightClockSim,
  FJ02: FizCourseSims4.mountNuclearDecayChainSim,
  FJ03: mountDecaySim,
  FJ04: FizCourseSims3.mountNuclearReactionSim,
  FJ05: FizCourseSims5.mountRadiationShieldingSim
};

let currentSimTopic = null;

function renderSimLab(topic, container) {
  if (!container) return;
  const builder = SIMS[bundles[topic]?.code];
  if (!builder) {
    cleanupSimLab();
    currentSimTopic = null;
    container.hidden = true;
    container.replaceChildren();
    return;
  }
  if (currentSimTopic === topic && !container.hidden && SIM_CLEANUP.fn) {
    redrawSimLab();
    return;
  }
  cleanupSimLab();
  currentSimTopic = topic;
  container.hidden = false;
  const handle = builder(container);
  // Ograniczenie ruchu w systemie: start w trybie „Statyczna”; „Animacja” włącza ruch na życzenie.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) container.querySelector('[data-view="static"]')?.click();
  SIM_CLEANUP.fn = () => { handle.stop(); currentSimTopic = null; };
  SIM_CLEANUP.redraw = handle.redraw;
}
