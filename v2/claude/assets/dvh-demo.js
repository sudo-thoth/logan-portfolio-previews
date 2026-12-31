/* ==========================================================================
   Synthetic Dose-Volume Histogram (DVH) Explorer
   100% client-side, zero dependencies, wholly synthetic sample curves
   ========================================================================== */

(() => {
  const MAX_DOSE = 80; // Gy
  const STEP_DOSE = 0.5; // Gy
  const SVG_NS = "http://www.w3.org/2000/svg";

  const VIEW = { w: 720, h: 390, padL: 64, padR: 26, padT: 26, padB: 54 };
  const PLOT_W = VIEW.w - VIEW.padL - VIEW.padR;
  const PLOT_H = VIEW.h - VIEW.padT - VIEW.padB;

  const REGIONS = [
    { id: "target", name: "Target PTV", role: "Synthetic target", color: "#22d3ee" },
    { id: "regionA", name: "Region A", role: "Adjacent ROI", color: "#a855f7" },
    { id: "regionB", name: "Region B", role: "Distal ROI", color: "#34d399" },
    { id: "regionC", name: "Region C", role: "Boundary ROI", color: "#fbbf24" }
  ];

  // Smooth monotonically non-increasing cumulative curves in % Volume (0–100)
  function logistic(d, midpoint, slope) {
    return 100 / (1 + Math.exp((d - midpoint) / slope));
  }

  function buildCurve(fn) {
    const pts = [];
    let prev = 100;
    for (let d = 0; d <= MAX_DOSE + 1e-6; d += STEP_DOSE) {
      const dose = Math.round(d * 10) / 10;
      let v = Math.max(0, Math.min(100, fn(dose)));
      // Clamp tiny residuals near zero and enforce monotonic non-increasing
      if (dose === 0) v = 100;
      if (v < 0.08) v = 0;
      v = Math.min(prev, v);
      prev = v;
      pts.push({ d: dose, v });
    }
    return pts;
  }

  const PLANS = {
    planA: {
      label: "Synthetic Plan A (Tight Gradient)",
      rx: 60,
      curves: {
        target: buildCurve((d) =>
          d < 54 ? 100 - 0.025 * d : logistic(d, 61.8, 1.35)
        ),
        regionA: buildCurve((d) =>
          0.62 * logistic(d, 28, 7.2) + 0.38 * logistic(d, 44, 5.2)
        ),
        regionB: buildCurve((d) =>
          0.74 * logistic(d, 15, 5.1) + 0.26 * logistic(d, 29, 4.6)
        ),
        regionC: buildCurve((d) =>
          0.55 * logistic(d, 11, 3.8) + 0.45 * logistic(d, 24, 4.2)
        )
      }
    },
    planB: {
      label: "Synthetic Plan B (Broader Margin)",
      rx: 60,
      curves: {
        target: buildCurve((d) =>
          d < 56 ? 100 - 0.015 * d : logistic(d, 63.4, 1.8)
        ),
        regionA: buildCurve((d) =>
          0.52 * logistic(d, 34, 8.2) + 0.48 * logistic(d, 50, 5.8)
        ),
        regionB: buildCurve((d) =>
          0.62 * logistic(d, 20, 6.2) + 0.38 * logistic(d, 36, 5.4)
        ),
        regionC: buildCurve((d) =>
          0.46 * logistic(d, 16, 4.8) + 0.54 * logistic(d, 31, 5.0)
        )
      }
    }
  };

  function el(tag, attrs = {}, text = "") {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
    if (text) node.textContent = text;
    return node;
  }

  function xFor(dose) {
    return VIEW.padL + (dose / MAX_DOSE) * PLOT_W;
  }

  function yFor(vol) {
    return VIEW.padT + (1 - vol / 100) * PLOT_H;
  }

  function volumeAtDose(curve, dose) {
    if (dose <= curve[0].d) return curve[0].v;
    const last = curve[curve.length - 1];
    if (dose >= last.d) return last.v;
    const idx = Math.floor(dose / STEP_DOSE);
    const p0 = curve[idx];
    const p1 = curve[Math.min(idx + 1, curve.length - 1)];
    if (!p1 || p1.d === p0.d) return p0.v;
    const t = (dose - p0.d) / (p1.d - p0.d);
    return p0.v + (p1.v - p0.v) * t;
  }

  function doseAtVolume(curve, targetVol) {
    for (let i = 0; i < curve.length - 1; i++) {
      const p0 = curve[i];
      const p1 = curve[i + 1];
      if (p0.v >= targetVol && p1.v <= targetVol) {
        if (p0.v === p1.v) return p0.d;
        const t = (p0.v - targetVol) / (p0.v - p1.v);
        return p0.d + (p1.d - p0.d) * t;
      }
    }
    return targetVol <= curve[curve.length - 1].v ? curve[curve.length - 1].d : 0;
  }

  function maxDose(curve) {
    for (let i = curve.length - 1; i >= 0; i--) {
      if (curve[i].v >= 0.5) return curve[i].d;
    }
    return 0;
  }

  function fmt(n, digits = 1) {
    return Number(n).toFixed(digits);
  }

  const COLUMN_INFO = {region:{label:"Region (Synthetic)",text:"Each color identifies one generated region of interest. Hide a region to isolate the remaining curves.",formula:"Volume % = 100 × counted volume / total region volume."},
    vdose: {
      label: "V(dose)",
      text: "The percent of this region's volume receiving <strong>at least</strong> the dose shown by the slider/cursor.",
      formula: "V(d) = volume % linearly interpolated between the two nearest 0.5 Gy sample points."
    },
    d95: {
      label: "D95",
      text: "The dose level at which cumulative volume has dropped to <strong>95%</strong> — the minimum dose covering the hottest 95% of the region.",
      formula: "D95 = dose where curve volume = 95%, interpolated between bracketing samples."
    },
    d50: {
      label: "D50",
      text: "The <strong>median</strong> dose — half the region's volume receives more than this, half receives less.",
      formula: "D50 = dose where curve volume = 50%, interpolated between bracketing samples."
    },
    d5: {
      label: "D5",
      text: "The dose level at which only the hottest <strong>5%</strong> of volume remains — a proxy for near-maximum dose.",
      formula: "D5 = dose where curve volume = 5%, interpolated between bracketing samples."
    },
    dmax: {
      label: "Dmax",
      text: "The highest sampled dose where this region's volume is still meaningfully non-zero (≥ 0.5%).",
      formula: "Dmax = highest 0.5 Gy sample with volume ≥ 0.5%, scanning from the top of the curve down."
    },
    v20: {
      label: "V20Gy",
      text: "The percent of volume receiving at least 20 Gy.",
      formula: "V20Gy = volume % at dose = 20, interpolated between the two nearest 0.5 Gy samples."
    },
    v40: {
      label: "V40Gy",
      text: "The percent of volume receiving at least 40 Gy.",
      formula: "V40Gy = volume % at dose = 40, interpolated between the two nearest 0.5 Gy samples."
    },
    v60: {
      label: "V60Gy",
      text: "The percent of volume receiving at least 60 Gy.",
      formula: "V60Gy = volume % at dose = 60, interpolated between the two nearest 0.5 Gy samples."
    }
  };

  function infoButtonHTML(uid, key) {
    const info = COLUMN_INFO[key];
    const btnId = `info-btn-${uid}-${key}`;
    const panelId = `info-panel-${uid}-${key}`;
    return `
      <span class="th-with-info">
        <span>${info.label}</span>
        <button type="button" class="info-btn" id="${btnId}" data-info-toggle aria-expanded="false" aria-describedby="${panelId}" aria-label="What is ${info.label}?">i</button>
        <span class="info-popover" id="${panelId}" role="note" hidden>
          ${info.text}
          <span class="info-formula">${info.formula}</span>
        </span>
      </span>
    `;
  }

  function pathFor(curve) {
    return curve
      .map((p, i) => `${i === 0 ? "M" : "L"} ${xFor(p.d).toFixed(1)} ${yFor(p.v).toFixed(1)}`)
      .join(" ");
  }

  function areaFor(curve) {
    const line = pathFor(curve);
    const last = curve[curve.length - 1];
    return `${line} L ${xFor(last.d).toFixed(1)} ${yFor(0).toFixed(1)} L ${xFor(0).toFixed(1)} ${yFor(0).toFixed(1)} Z`;
  }

  function mountDVH(root) {
    const uid = root.getAttribute("data-dvh-app") || "main";
    const state = {
      planKey: "planA",
      dose: 40,
      showRx: true,
      visible: { target: true, regionA: true, regionB: true, regionC: true },
      compareA: "target",
      compareB: "regionA"
    };

    root.innerHTML = `
      <div class="lab-toolbar">
        <div class="segmented" role="group" aria-label="Select synthetic dose plan">
          <button type="button" data-plan="planA" aria-pressed="true">Plan A: Tight Gradient</button>
          <button type="button" data-plan="planB" aria-pressed="false">Plan B: Broader Margin</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.55rem;align-items:center;">
          <button type="button" class="btn btn-secondary btn-sm" data-toggle-rx aria-pressed="true">
            Ref 60 Gy line: On
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-dvh-reset>Reset demo</button>
          <span class="badge badge-synthetic">Wholly Synthetic Data</span>
        </div>
      </div>

      <div class="dvh-layout">
        <div class="chart-frame">
          <svg class="chart-svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}" role="img"
               aria-label="Interactive cumulative dose-volume histogram with dose in Gray on the horizontal axis and cumulative volume percentage on the vertical axis."
               data-chart>
          </svg>
          <div class="slider-row">
            <label for="dvh-slider-${uid}">Inspect dose (Gy)</label>
            <input id="dvh-slider-${uid}" type="range" min="0" max="${MAX_DOSE}" step="0.5" value="${state.dose}" data-slider>
            <span class="readout-chip" data-dose-readout aria-live="polite">${fmt(state.dose)} Gy</span>
          </div>
        </div>

        <aside class="dvh-sidebar" aria-label="DVH region toggles and comparison">
          <div>
            <div class="roi-sub" style="margin-bottom:0.5rem;text-transform:uppercase;letter-spacing:0.05em;">
              Regions at <span data-sidebar-dose>${fmt(state.dose)} Gy</span> (toggle visibility)
            </div>
            <div class="roi-list" data-roi-list></div>
          </div>

          <div class="compare-box">
            <h4>Compare Two Regions</h4>
            <div class="compare-selects">
              <div>
                <label class="sr-only" for="cmp-a-${uid}">First region</label>
                <select id="cmp-a-${uid}" class="field-select" data-cmp-a></select>
              </div>
              <div>
                <label class="sr-only" for="cmp-b-${uid}">Second region</label>
                <select id="cmp-b-${uid}" class="field-select" data-cmp-b></select>
              </div>
            </div>
            <div class="compare-result" data-cmp-result aria-live="polite"></div>
          </div>
        </aside>
      </div>

      <div class="table-wrap" role="region" aria-label="Computed synthetic DVH metrics table">
        <table>
          <thead>
            <tr>
              <th>${infoButtonHTML(uid, "region")}</th>
              <th>
                <span class="th-with-info">
                  <span>V(<span data-th-dose>${fmt(state.dose)}</span> Gy)</span>
                  <button type="button" class="info-btn" id="info-btn-${uid}-vdose" data-info-toggle aria-expanded="false" aria-describedby="info-panel-${uid}-vdose" aria-label="What is V(dose)?">i</button>
                  <span class="info-popover" id="info-panel-${uid}-vdose" role="note" hidden>
                    ${COLUMN_INFO.vdose.text}
                    <span class="info-formula">${COLUMN_INFO.vdose.formula}</span>
                  </span>
                </span>
              </th>
              <th>${infoButtonHTML(uid, "d95")} (Gy)</th>
              <th>${infoButtonHTML(uid, "d50")} (Gy)</th>
              <th>${infoButtonHTML(uid, "d5")} (Gy)</th>
              <th>${infoButtonHTML(uid, "dmax")} (Gy)</th>
              <th>${infoButtonHTML(uid, "v20")} (%)</th>
              <th>${infoButtonHTML(uid, "v40")} (%)</th>
              <th>${infoButtonHTML(uid, "v60")} (%)</th>
            </tr>
          </thead>
          <tbody data-metrics-body></tbody>
        </table>
      </div>
      <div class="disclaimer-bar">
        <strong>Synthetic case study notice:</strong> All curves, region labels, and dose metrics above are mathematically generated sample data for demonstrating cumulative DVH visualization and comparison in Gy vs. % volume. No patient, clinical, or measured treatment records are used.
      </div>
    `;

    const svg = root.querySelector("[data-chart]");
    const slider = root.querySelector("[data-slider]");
    const doseReadout = root.querySelector("[data-dose-readout]");
    const sidebarDose = root.querySelector("[data-sidebar-dose]");
    const thDose = root.querySelector("[data-th-dose]");
    const roiList = root.querySelector("[data-roi-list]");
    const cmpA = root.querySelector("[data-cmp-a]");
    const cmpB = root.querySelector("[data-cmp-b]");
    const cmpResult = root.querySelector("[data-cmp-result]");
    const metricsBody = root.querySelector("[data-metrics-body]");
    const rxBtn = root.querySelector("[data-toggle-rx]");
    const resetBtn = root.querySelector("[data-dvh-reset]");
    const planBtns = Array.from(root.querySelectorAll("[data-plan]"));
    const DEFAULT_STATE = {
      planKey: "planA",
      dose: 40,
      showRx: true,
      visible: { target: true, regionA: true, regionB: true, regionC: true },
      compareA: "target",
      compareB: "regionA"
    };

    // Populate region checkboxes
    REGIONS.forEach((r) => {
      const label = document.createElement("label");
      label.className = "roi-toggle";
      label.setAttribute("data-roi-card", r.id);
      label.innerHTML = `
        <input type="checkbox" checked data-roi-check="${r.id}">
        <span class="roi-left">
          <span class="roi-swatch" style="background:${r.color};box-shadow:0 0 10px ${r.color}88;"></span>
          <span>
            <span class="roi-name" style="display:block;">${r.name}</span>
            <span class="roi-sub">${r.role}</span>
          </span>
        </span>
        <span class="roi-val" data-roi-val="${r.id}">--%</span>
      `;
      roiList.appendChild(label);

      const optA = new Option(r.name, r.id, false, r.id === state.compareA);
      const optB = new Option(r.name, r.id, false, r.id === state.compareB);
      cmpA.add(optA);
      cmpB.add(optB);
    });

    function draw() {
      const plan = PLANS[state.planKey];
      svg.innerHTML = "";

      const defs = el("defs");
      REGIONS.forEach((r) => {
        const grad = el("linearGradient", {
          id: `grad-${uid}-${r.id}`,
          x1: "0", y1: "0", x2: "0", y2: "1"
        });
        grad.appendChild(el("stop", { offset: "0%", "stop-color": r.color, "stop-opacity": "0.24" }));
        grad.appendChild(el("stop", { offset: "100%", "stop-color": r.color, "stop-opacity": "0.0" }));
        defs.appendChild(grad);
      });
      const plotClip = el("clipPath", { id: `plot-clip-${uid}` });
      plotClip.appendChild(el("rect", {
        x: VIEW.padL, y: VIEW.padT, width: PLOT_W, height: PLOT_H
      }));
      defs.appendChild(plotClip);
      svg.appendChild(defs);

      // Subtle background plot box
      svg.appendChild(el("rect", {
        x: VIEW.padL, y: VIEW.padT, width: PLOT_W, height: PLOT_H,
        fill: "#090e1c", stroke: "rgba(148,163,184,0.22)", "stroke-width": 1
      }));

      // Horizontal gridlines (Volume %)
      for (let v = 0; v <= 100; v += 20) {
        const y = yFor(v);
        svg.appendChild(el("line", {
          x1: VIEW.padL, y1: y, x2: VIEW.padL + PLOT_W, y2: y,
          stroke: "rgba(148,163,184,0.14)", "stroke-dasharray": v === 0 ? "none" : "4 5"
        }));
        svg.appendChild(el("text", {
          x: VIEW.padL - 12, y: y + 4,
          fill: "#93a6c9", "font-size": 12, "font-family": "ui-monospace, monospace",
          "text-anchor": "end"
        }, `${v}%`));
      }

      // Vertical gridlines (Dose Gy)
      for (let d = 0; d <= MAX_DOSE; d += 10) {
        const x = xFor(d);
        svg.appendChild(el("line", {
          x1: x, y1: VIEW.padT, x2: x, y2: VIEW.padT + PLOT_H,
          stroke: "rgba(148,163,184,0.14)", "stroke-dasharray": d === 0 ? "none" : "4 5"
        }));
        svg.appendChild(el("text", {
          x, y: VIEW.padT + PLOT_H + 22,
          fill: "#93a6c9", "font-size": 12, "font-family": "ui-monospace, monospace",
          "text-anchor": "middle"
        }, `${d}`));
      }

      // Axis titles
      svg.appendChild(el("text", {
        x: VIEW.padL + PLOT_W / 2, y: VIEW.h - 10,
        fill: "#c0cde6", "font-size": 13, "font-weight": 700,
        "font-family": "ui-monospace, monospace", "text-anchor": "middle"
      }, "Cumulative Dose (Gy)"));

      const yTitle = el("text", {
        x: 18, y: VIEW.padT + PLOT_H / 2,
        fill: "#c0cde6", "font-size": 13, "font-weight": 700,
        "font-family": "ui-monospace, monospace", "text-anchor": "middle",
        transform: `rotate(-90 18 ${VIEW.padT + PLOT_H / 2})`
      }, "Volume (%)");
      svg.appendChild(yTitle);

      // Reference prescription marker
      if (state.showRx) {
        const rxX = xFor(plan.rx);
        svg.appendChild(el("line", {
          x1: rxX, y1: VIEW.padT, x2: rxX, y2: VIEW.padT + PLOT_H,
          stroke: "#fb7185", "stroke-width": 1.6, "stroke-dasharray": "6 4"
        }));
        svg.appendChild(el("text", {
          x: rxX - 6, y: VIEW.padT + 16,
          fill: "#fecdd3", "font-size": 11, "font-family": "ui-monospace, monospace",
          "text-anchor": "end", "font-weight": 700
        }, `Ref ${plan.rx} Gy`));
      }

      // Curves — clipped to the plot rectangle so no region path can draw outside its own plot
      const curveGroup = el("g", { "clip-path": `url(#plot-clip-${uid})` });
      REGIONS.forEach((r) => {
        if (!state.visible[r.id]) return;
        const curve = plan.curves[r.id];
        curveGroup.appendChild(el("path", {
          d: areaFor(curve),
          fill: `url(#grad-${uid}-${r.id})`
        }));
        curveGroup.appendChild(el("path", {
          d: pathFor(curve),
          fill: "none",
          stroke: r.color,
          "stroke-width": 2.9,
          "stroke-linejoin": "round",
          "stroke-linecap": "round"
        }));
      });
      svg.appendChild(curveGroup);

      // Active dose cursor line & points
      const cx = xFor(state.dose);
      svg.appendChild(el("line", {
        x1: cx, y1: VIEW.padT, x2: cx, y2: VIEW.padT + PLOT_H,
        stroke: "rgba(244,247,255,0.7)", "stroke-width": 1.5
      }));

      // Active points
      REGIONS.forEach((r) => {
        if (!state.visible[r.id]) return;
        const vol = volumeAtDose(plan.curves[r.id], state.dose);
        const cy = yFor(vol);
        svg.appendChild(el("circle", {
          cx, cy, r: 5.5,
          fill: r.color, stroke: "#060912", "stroke-width": 2
        }));
      });

      // Cursor badge at top
      const badgeW = 76;
      const clampedX = Math.min(Math.max(cx - badgeW / 2, VIEW.padL + 2), VIEW.padL + PLOT_W - badgeW - 2);
      svg.appendChild(el("rect", {
        x: clampedX, y: VIEW.padT - 22, width: badgeW, height: 18, rx: 9,
        fill: "#22d3ee"
      }));
      svg.appendChild(el("text", {
        x: clampedX + badgeW / 2, y: VIEW.padT - 9,
        fill: "#050811", "font-size": 11, "font-weight": 800,
        "font-family": "ui-monospace, monospace", "text-anchor": "middle"
      }, `${fmt(state.dose)} Gy`));

      // Update numeric readouts
      doseReadout.textContent = `${fmt(state.dose)} Gy`;
      sidebarDose.textContent = `${fmt(state.dose)} Gy`;
      thDose.textContent = fmt(state.dose);
      slider.value = String(state.dose);

      REGIONS.forEach((r) => {
        const vol = volumeAtDose(plan.curves[r.id], state.dose);
        const valEl = root.querySelector(`[data-roi-val="${r.id}"]`);
        const cardEl = root.querySelector(`[data-roi-card="${r.id}"]`);
        if (valEl) valEl.textContent = `${fmt(vol)}%`;
        if (cardEl) cardEl.classList.toggle("is-off", !state.visible[r.id]);
      });

      // Region comparison readout
      const regA = REGIONS.find((r) => r.id === state.compareA);
      const regB = REGIONS.find((r) => r.id === state.compareB);
      const vA = volumeAtDose(plan.curves[regA.id], state.dose);
      const vB = volumeAtDose(plan.curves[regB.id], state.dose);
      const d50A = doseAtVolume(plan.curves[regA.id], 50);
      const d50B = doseAtVolume(plan.curves[regB.id], 50);
      const diffV = vA - vB;
      const diffD50 = d50A - d50B;
      const signV = diffV >= 0 ? "+" : "";
      const signD = diffD50 >= 0 ? "+" : "";

      cmpResult.innerHTML = `
        <div style="margin-bottom:0.35rem;">
          At <strong>${fmt(state.dose)} Gy</strong>:
          <span style="color:${regA.color}">${regA.name}</span> ${fmt(vA)}% vs
          <span style="color:${regB.color}">${regB.name}</span> ${fmt(vB)}%
        </div>
        <div style="color:#f4f7ff;">
          ΔV(${fmt(state.dose)} Gy) = <strong>${signV}${fmt(diffV)}%</strong> · ΔD50 = <strong>${signD}${fmt(diffD50)} Gy</strong>
        </div>
      `;

      // Metrics table
      metricsBody.innerHTML = REGIONS.map((r) => {
        const curve = plan.curves[r.id];
        const rowOpacity = state.visible[r.id] ? "1" : "0.45";
        return `
          <tr style="opacity:${rowOpacity};">
            <td>
              <span style="display:inline-flex;align-items:center;gap:0.5rem;font-weight:700;">
                <span style="width:10px;height:10px;border-radius:3px;background:${r.color};display:inline-block;"></span>
                ${r.name}
              </span>
            </td>
            <td class="mono"><strong>${fmt(volumeAtDose(curve, state.dose))}%</strong></td>
            <td class="mono">${fmt(doseAtVolume(curve, 95))} Gy</td>
            <td class="mono">${fmt(doseAtVolume(curve, 50))} Gy</td>
            <td class="mono">${fmt(doseAtVolume(curve, 5))} Gy</td>
            <td class="mono">${fmt(maxDose(curve))} Gy</td>
            <td class="mono">${fmt(volumeAtDose(curve, 20))}%</td>
            <td class="mono">${fmt(volumeAtDose(curve, 40))}%</td>
            <td class="mono">${fmt(volumeAtDose(curve, 60))}%</td>
          </tr>
        `;
      }).join("");
    }

    // Event bindings
    planBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.planKey = btn.getAttribute("data-plan");
        planBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        draw();
      });
    });

    rxBtn.addEventListener("click", () => {
      state.showRx = !state.showRx;
      rxBtn.setAttribute("aria-pressed", String(state.showRx));
      rxBtn.textContent = `Ref 60 Gy line: ${state.showRx ? "On" : "Off"}`;
      draw();
    });

    slider.addEventListener("input", () => {
      state.dose = parseFloat(slider.value);
      draw();
    });

    root.querySelectorAll("[data-roi-check]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.getAttribute("data-roi-check");
        state.visible[id] = cb.checked;
        draw();
      });
    });

    cmpA.addEventListener("change", () => {
      state.compareA = cmpA.value;
      draw();
    });

    cmpB.addEventListener("change", () => {
      state.compareB = cmpB.value;
      draw();
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        Object.assign(state, DEFAULT_STATE, { visible: { ...DEFAULT_STATE.visible } });
        planBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-plan") === state.planKey)));
        rxBtn.setAttribute("aria-pressed", String(state.showRx));
        rxBtn.textContent = `Ref 60 Gy line: ${state.showRx ? "On" : "Off"}`;
        root.querySelectorAll("[data-roi-check]").forEach((cb) => {
          cb.checked = state.visible[cb.getAttribute("data-roi-check")];
        });
        cmpA.value = state.compareA;
        cmpB.value = state.compareB;
        draw();
      });
    }

    // Pointer scrubbing on SVG
    let dragging = false;
    function updateFromPointer(event) {
      const rect = svg.getBoundingClientRect();
      const scaleX = VIEW.w / rect.width;
      const svgX = (event.clientX - rect.left) * scaleX;
      const ratio = (svgX - VIEW.padL) / PLOT_W;
      const clamped = Math.max(0, Math.min(1, ratio));
      state.dose = Math.round((clamped * MAX_DOSE) / STEP_DOSE) * STEP_DOSE;
      draw();
    }

    svg.addEventListener("pointerdown", (e) => {
      dragging = true;
      if (svg.setPointerCapture) svg.setPointerCapture(e.pointerId);
      updateFromPointer(e);
    });
    svg.addEventListener("pointermove", (e) => {
      if (dragging) updateFromPointer(e);
    });
    svg.addEventListener("pointerup", () => { dragging = false; });
    svg.addEventListener("pointercancel", () => { dragging = false; });

    draw();
  }

  document.querySelectorAll("[data-dvh-app]").forEach(mountDVH);
})();
