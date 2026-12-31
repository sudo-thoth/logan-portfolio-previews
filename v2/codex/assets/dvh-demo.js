/* ==========================================================================
   Synthetic Dose-Volume Histogram (DVH) Explorer (v2)
   100% offline, zero dependencies, wholly synthetic sample curves
   Clipped plot bounds + accessible column info buttons + reset control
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

  // Column info definitions matching exact JS math below
  const COLUMN_INFO = {
    region: {
      title: "Region (Synthetic)",
      meaning: "Name of the wholly synthetic region of interest (ROI) represented by each cumulative DVH curve.",
      units: "Label (categorical)",
      formula: "Analytic sigmoid curves sampled every 0.5 Gy from 0 to 80 Gy, clamped to [0, 100]% and enforced monotonically non-increasing."
    },
    v_cursor: {
      title: "V(d) at Active Dose Cursor",
      meaning: "Percentage of the synthetic region receiving at least the currently selected cursor dose d.",
      units: "% volume (at dose d in Gy)",
      formula: "Linear interpolation between adjacent 0.5 Gy grid samples (p0, p1): V(d) = p0.v + (p1.v - p0.v) * (d - p0.d) / (p1.d - p0.d)."
    },
    d95: {
      title: "D95 — Dose to 95% Volume",
      meaning: "Minimum dose covering at least 95% of the region. Commonly used to check target coverage uniformity.",
      units: "Gy",
      formula: "First interval where p0.v >= 95 >= p1.v: D95 = p0.d + (p1.d - p0.d) * (p0.v - 95) / (p0.v - p1.v)."
    },
    d50: {
      title: "D50 — Median Dose",
      meaning: "Dose received by 50% of the region volume (curve midpoint). Useful for comparing central dose shift between regions or plans.",
      units: "Gy",
      formula: "First interval where p0.v >= 50 >= p1.v: D50 = p0.d + (p1.d - p0.d) * (p0.v - 50) / (p0.v - p1.v)."
    },
    d5: {
      title: "D5 — Near-Maximum Dose",
      meaning: "Dose received by the hottest 5% of the region volume, highlighting high-dose tails without single-point noise.",
      units: "Gy",
      formula: "First interval where p0.v >= 5 >= p1.v: D5 = p0.d + (p1.d - p0.d) * (p0.v - 5) / (p0.v - p1.v)."
    },
    dmax: {
      title: "Dmax — Practical Maximum Dose",
      meaning: "Highest sampled dose where the synthetic curve retains at least 0.5% volume (avoids floating-point sigmoid tail infinity).",
      units: "Gy",
      formula: "max{ d in grid : V(d) >= 0.5% }, scanned backward from 80 Gy in 0.5 Gy steps (0 Gy if none)."
    },
    v20: {
      title: "V20Gy — Volume at 20 Gy",
      meaning: "Percentage of the synthetic region receiving at least 20 Gy.",
      units: "% volume",
      formula: "volumeAtDose(curve, 20) using linear interpolation on the 0.5 Gy grid (exact sample at d = 20.0 Gy)."
    },
    v40: {
      title: "V40Gy — Volume at 40 Gy",
      meaning: "Percentage of the synthetic region receiving at least 40 Gy.",
      units: "% volume",
      formula: "volumeAtDose(curve, 40) using linear interpolation on the 0.5 Gy grid (exact sample at d = 40.0 Gy)."
    },
    v60: {
      title: "V60Gy — Volume at 60 Gy",
      meaning: "Percentage of the synthetic region receiving at least 60 Gy.",
      units: "% volume",
      formula: "volumeAtDose(curve, 60) using linear interpolation on the 0.5 Gy grid (exact sample at d = 60.0 Gy)."
    }
  };

  function logistic(d, midpoint, slope) {
    return 100 / (1 + Math.exp((d - midpoint) / slope));
  }

  function buildCurve(fn) {
    const pts = [];
    let prev = 100;
    for (let d = 0; d <= MAX_DOSE + 1e-6; d += STEP_DOSE) {
      const dose = Math.round(d * 10) / 10;
      let v = Math.max(0, Math.min(100, fn(dose)));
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
      defaultRx: 60,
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
      defaultRx: 60,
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

  function headerCell(labelHtml, key, uid) {
    return `
      <th>
        <span class="th-with-info">
          <span>${labelHtml}</span>
          <button type="button" class="info-btn" data-info-key="${key}"
                  aria-expanded="false" aria-controls="dvh-info-${uid}"
                  aria-label="Explain ${COLUMN_INFO[key].title}">i</button>
        </span>
      </th>
    `;
  }

  function mountDVH(root) {
    const uid = root.getAttribute("data-dvh-app") || "main";
    const defaults = () => ({
      planKey: "planA",
      dose: 40,
      rxDose: 60,
      showRx: true,
      overlayOther: false,
      visible: { target: true, regionA: true, regionB: true, regionC: true },
      compareA: "target",
      compareB: "regionA",
      activeInfo: null
    });
    let state = defaults();
    let lastInfoBtn = null;

    root.innerHTML = `
      <div class="lab-toolbar">
        <div class="segmented" role="group" aria-label="Select synthetic dose plan">
          <button type="button" data-plan="planA" aria-pressed="true">Plan A: Tight Gradient</button>
          <button type="button" data-plan="planB" aria-pressed="false">Plan B: Broader Margin</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.55rem;align-items:center;">
          <button type="button" class="btn btn-secondary btn-sm" data-toggle-overlay aria-pressed="false">
            Overlay A vs B: Off
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-toggle-rx aria-pressed="true">
            Ref line: On
          </button>
          <button type="button" class="btn-reset" data-dvh-reset>Reset demo</button>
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
          <div class="slider-row" style="margin-top:0.65rem;padding-top:0.65rem;">
            <label for="dvh-rx-${uid}">Ref line (Gy)</label>
            <input id="dvh-rx-${uid}" type="range" min="10" max="${MAX_DOSE}" step="1" value="${state.rxDose}" data-rx-slider>
            <span class="readout-chip" style="color:#fecdd3;background:rgba(251,113,133,0.14);border-color:rgba(251,113,133,0.38);" data-rx-readout>${state.rxDose} Gy</span>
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
            <div class="plan-delta-box" data-plan-delta hidden aria-live="polite"></div>
          </div>
        </aside>
      </div>

      <div class="table-wrap" role="region" aria-label="Computed synthetic DVH metrics table">
        <table>
          <thead>
            <tr>
              ${headerCell("Region (Synthetic)", "region", uid)}
              ${headerCell(`V(<span data-th-dose>${fmt(state.dose)}</span> Gy)`, "v_cursor", uid)}
              ${headerCell("D95 (Gy)", "d95", uid)}
              ${headerCell("D50 (Gy)", "d50", uid)}
              ${headerCell("D5 (Gy)", "d5", uid)}
              ${headerCell("Dmax (Gy)", "dmax", uid)}
              ${headerCell("V20Gy (%)", "v20", uid)}
              ${headerCell("V40Gy (%)", "v40", uid)}
              ${headerCell("V60Gy (%)", "v60", uid)}
            </tr>
          </thead>
          <tbody data-metrics-body></tbody>
        </table>
      </div>

      <div class="dvh-info-panel" id="dvh-info-${uid}" role="region" aria-label="Column metric explanation" aria-live="polite" hidden data-info-panel>
        <div class="dvh-info-head">
          <h4 class="dvh-info-title" data-info-title></h4>
          <button type="button" class="btn-mini" data-info-close aria-label="Close metric explanation">Close (Esc)</button>
        </div>
        <div class="dvh-info-grid">
          <div class="dvh-info-cell"><strong>Meaning</strong><span data-info-meaning></span></div>
          <div class="dvh-info-cell"><strong>Units</strong><span class="mono" data-info-units></span></div>
          <div class="dvh-info-cell"><strong>Formula (matches JS)</strong><span class="mono" data-info-formula></span></div>
        </div>
      </div>

      <div class="disclaimer-bar">
        <strong>Synthetic case study notice:</strong> Tap or press Enter on any <strong>i</strong> button in the table header to inspect that metric's meaning, units, and exact JS formula. All curves and metrics are wholly synthetic sample data—no patient, clinical, or measured treatment records are used.
      </div>
    `;

    const svg = root.querySelector("[data-chart]");
    const slider = root.querySelector("[data-slider]");
    const rxSlider = root.querySelector("[data-rx-slider]");
    const doseReadout = root.querySelector("[data-dose-readout]");
    const rxReadout = root.querySelector("[data-rx-readout]");
    const sidebarDose = root.querySelector("[data-sidebar-dose]");
    const thDose = root.querySelector("[data-th-dose]");
    const roiList = root.querySelector("[data-roi-list]");
    const cmpA = root.querySelector("[data-cmp-a]");
    const cmpB = root.querySelector("[data-cmp-b]");
    const cmpResult = root.querySelector("[data-cmp-result]");
    const metricsBody = root.querySelector("[data-metrics-body]");
    const rxBtn = root.querySelector("[data-toggle-rx]");
    const overlayBtn = root.querySelector("[data-toggle-overlay]");
    const planDeltaEl = root.querySelector("[data-plan-delta]");
    const resetBtn = root.querySelector("[data-dvh-reset]");
    const planBtns = Array.from(root.querySelectorAll("[data-plan]"));
    const infoBtns = Array.from(root.querySelectorAll("[data-info-key]"));
    const infoPanel = root.querySelector("[data-info-panel]");
    const infoTitle = root.querySelector("[data-info-title]");
    const infoMeaning = root.querySelector("[data-info-meaning]");
    const infoUnits = root.querySelector("[data-info-units]");
    const infoFormula = root.querySelector("[data-info-formula]");
    const infoClose = root.querySelector("[data-info-close]");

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

      cmpA.add(new Option(r.name, r.id, false, r.id === state.compareA));
      cmpB.add(new Option(r.name, r.id, false, r.id === state.compareB));
    });

    function syncInfoPanel() {
      infoBtns.forEach((btn) => {
        const isOpen = state.activeInfo === btn.getAttribute("data-info-key");
        btn.setAttribute("aria-expanded", String(isOpen));
      });

      if (!state.activeInfo || !COLUMN_INFO[state.activeInfo]) {
        infoPanel.hidden = true;
        return;
      }

      const info = COLUMN_INFO[state.activeInfo];
      infoTitle.textContent = info.title;
      infoMeaning.textContent = info.meaning;
      infoUnits.textContent = info.units;
      infoFormula.textContent = info.formula;
      infoPanel.hidden = false;
    }

    function draw() {
      const plan = PLANS[state.planKey];
      svg.innerHTML = "";

      const clipId = `dvh-plot-clip-${uid}`;
      const defs = el("defs");

      // Strict plot-bounds clipPath so curves, areas, ref line, and dots stay inside axes
      const clipPath = el("clipPath", { id: clipId });
      clipPath.appendChild(el("rect", {
        x: VIEW.padL, y: VIEW.padT, width: PLOT_W, height: PLOT_H
      }));
      defs.appendChild(clipPath);

      REGIONS.forEach((r) => {
        const grad = el("linearGradient", {
          id: `grad-${uid}-${r.id}`,
          x1: "0", y1: "0", x2: "0", y2: "1"
        });
        grad.appendChild(el("stop", { offset: "0%", "stop-color": r.color, "stop-opacity": "0.24" }));
        grad.appendChild(el("stop", { offset: "100%", "stop-color": r.color, "stop-opacity": "0.0" }));
        defs.appendChild(grad);
      });
      svg.appendChild(defs);

      // Plot frame
      svg.appendChild(el("rect", {
        x: VIEW.padL, y: VIEW.padT, width: PLOT_W, height: PLOT_H,
        fill: "#090e1c", stroke: "rgba(148,163,184,0.22)", "stroke-width": 1
      }));

      // Gridlines (Volume %)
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

      // Gridlines (Dose Gy)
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

      svg.appendChild(el("text", {
        x: 18, y: VIEW.padT + PLOT_H / 2,
        fill: "#c0cde6", "font-size": 13, "font-weight": 700,
        "font-family": "ui-monospace, monospace", "text-anchor": "middle",
        transform: `rotate(-90 18 ${VIEW.padT + PLOT_H / 2})`
      }, "Volume (%)"));

      // Clipped plot layer — ALL paths, ref line, cursor & markers clipped strictly inside bounds
      const plotGroup = el("g", { "clip-path": `url(#${clipId})` });

      if (state.showRx) {
        const rxX = xFor(state.rxDose);
        plotGroup.appendChild(el("line", {
          x1: rxX, y1: VIEW.padT, x2: rxX, y2: VIEW.padT + PLOT_H,
          stroke: "#fb7185", "stroke-width": 1.7, "stroke-dasharray": "6 4"
        }));
        const alignRight = state.rxDose < 18;
        plotGroup.appendChild(el("text", {
          x: alignRight ? rxX + 6 : rxX - 6, y: VIEW.padT + 16,
          fill: "#fecdd3", "font-size": 11, "font-family": "ui-monospace, monospace",
          "text-anchor": alignRight ? "start" : "end", "font-weight": 700
        }, `Ref ${state.rxDose} Gy`));
      }

      const otherKey = state.planKey === "planA" ? "planB" : "planA";
      const otherPlan = PLANS[otherKey];

      if (state.overlayOther) {
        REGIONS.forEach((r) => {
          if (!state.visible[r.id]) return;
          plotGroup.appendChild(el("path", {
            d: pathFor(otherPlan.curves[r.id]),
            fill: "none",
            stroke: r.color,
            "stroke-width": 1.9,
            "stroke-opacity": 0.52,
            "stroke-dasharray": "6 5",
            "stroke-linejoin": "round"
          }));
        });
      }

      REGIONS.forEach((r) => {
        if (!state.visible[r.id]) return;
        const curve = plan.curves[r.id];
        plotGroup.appendChild(el("path", {
          d: areaFor(curve),
          fill: `url(#grad-${uid}-${r.id})`
        }));
        plotGroup.appendChild(el("path", {
          d: pathFor(curve),
          fill: "none",
          stroke: r.color,
          "stroke-width": 2.9,
          "stroke-linejoin": "round",
          "stroke-linecap": "round"
        }));
      });

      const cx = xFor(state.dose);
      plotGroup.appendChild(el("line", {
        x1: cx, y1: VIEW.padT, x2: cx, y2: VIEW.padT + PLOT_H,
        stroke: "rgba(244,247,255,0.72)", "stroke-width": 1.5
      }));

      REGIONS.forEach((r) => {
        if (!state.visible[r.id]) return;
        const vol = volumeAtDose(plan.curves[r.id], state.dose);
        plotGroup.appendChild(el("circle", {
          cx, cy: yFor(vol), r: 5.5,
          fill: r.color, stroke: "#060912", "stroke-width": 2
        }));
      });

      svg.appendChild(plotGroup);

      // Cursor pill above plot frame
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

      // Sync UI readouts
      doseReadout.textContent = `${fmt(state.dose)} Gy`;
      rxReadout.textContent = `${state.rxDose} Gy`;
      sidebarDose.textContent = `${fmt(state.dose)} Gy`;
      thDose.textContent = fmt(state.dose);
      slider.value = String(state.dose);
      rxSlider.value = String(state.rxDose);
      cmpA.value = state.compareA;
      cmpB.value = state.compareB;
      planBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-plan") === state.planKey)));
      rxBtn.setAttribute("aria-pressed", String(state.showRx));
      rxBtn.textContent = `Ref line: ${state.showRx ? "On" : "Off"}`;
      overlayBtn.setAttribute("aria-pressed", String(state.overlayOther));
      overlayBtn.textContent = `Overlay A vs B: ${state.overlayOther ? "On" : "Off"}`;

      if (state.overlayOther) {
        const regA = REGIONS.find((r) => r.id === state.compareA);
        const curV = volumeAtDose(plan.curves[regA.id], state.dose);
        const othV = volumeAtDose(otherPlan.curves[regA.id], state.dose);
        const curD50 = doseAtVolume(plan.curves[regA.id], 50);
        const othD50 = doseAtVolume(otherPlan.curves[regA.id], 50);
        const dv = curV - othV;
        const dd = curD50 - othD50;
        const activeLabel = state.planKey === "planA" ? "Plan A" : "Plan B";
        const otherLabel = otherKey === "planA" ? "Plan A" : "Plan B";
        planDeltaEl.hidden = false;
        planDeltaEl.innerHTML = `
          <div><strong>Dashed overlay:</strong> ${otherLabel}</div>
          <div>${regA.name} (${activeLabel} − ${otherLabel}): ΔV = <strong>${dv >= 0 ? "+" : ""}${fmt(dv)}%</strong> · ΔD50 = <strong>${dd >= 0 ? "+" : ""}${fmt(dd)} Gy</strong></div>
        `;
      } else {
        planDeltaEl.hidden = true;
      }

      REGIONS.forEach((r) => {
        const vol = volumeAtDose(plan.curves[r.id], state.dose);
        const valEl = root.querySelector(`[data-roi-val="${r.id}"]`);
        const cardEl = root.querySelector(`[data-roi-card="${r.id}"]`);
        const cb = root.querySelector(`[data-roi-check="${r.id}"]`);
        if (valEl) valEl.textContent = `${fmt(vol)}%`;
        if (cardEl) cardEl.classList.toggle("is-off", !state.visible[r.id]);
        if (cb) cb.checked = Boolean(state.visible[r.id]);
      });

      const regA = REGIONS.find((r) => r.id === state.compareA);
      const regB = REGIONS.find((r) => r.id === state.compareB);
      const vA = volumeAtDose(plan.curves[regA.id], state.dose);
      const vB = volumeAtDose(plan.curves[regB.id], state.dose);
      const d50A = doseAtVolume(plan.curves[regA.id], 50);
      const d50B = doseAtVolume(plan.curves[regB.id], 50);
      const diffV = vA - vB;
      const diffD50 = d50A - d50B;
      cmpResult.innerHTML = `
        <div style="margin-bottom:0.35rem;">
          At <strong>${fmt(state.dose)} Gy</strong>:
          <span style="color:${regA.color}">${regA.name}</span> ${fmt(vA)}% vs
          <span style="color:${regB.color}">${regB.name}</span> ${fmt(vB)}%
        </div>
        <div style="color:#f4f7ff;">
          ΔV(${fmt(state.dose)} Gy) = <strong>${diffV >= 0 ? "+" : ""}${fmt(diffV)}%</strong> · ΔD50 = <strong>${diffD50 >= 0 ? "+" : ""}${fmt(diffD50)} Gy</strong>
        </div>
      `;

      metricsBody.innerHTML = REGIONS.map((r) => {
        const curve = plan.curves[r.id];
        return `
          <tr style="opacity:${state.visible[r.id] ? "1" : "0.45"};">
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

      syncInfoPanel();
    }

    planBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.planKey = btn.getAttribute("data-plan");
        draw();
      });
    });

    rxBtn.addEventListener("click", () => {
      state.showRx = !state.showRx;
      draw();
    });

    overlayBtn.addEventListener("click", () => {
      state.overlayOther = !state.overlayOther;
      draw();
    });

    slider.addEventListener("input", () => {
      state.dose = parseFloat(slider.value);
      draw();
    });

    rxSlider.addEventListener("input", () => {
      state.rxDose = parseInt(rxSlider.value, 10);
      draw();
    });

    resetBtn.addEventListener("click", () => {
      state = defaults();
      draw();
    });

    root.querySelectorAll("[data-roi-check]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.visible[cb.getAttribute("data-roi-check")] = cb.checked;
        draw();
      });
    });

    cmpA.addEventListener("change", () => { state.compareA = cmpA.value; draw(); });
    cmpB.addEventListener("change", () => { state.compareB = cmpB.value; draw(); });

    infoBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-info-key");
        if (state.activeInfo === key) {
          state.activeInfo = null;
        } else {
          state.activeInfo = key;
          lastInfoBtn = btn;
        }
        syncInfoPanel();
      });
    });

    infoClose.addEventListener("click", () => {
      state.activeInfo = null;
      syncInfoPanel();
      if (lastInfoBtn) lastInfoBtn.focus();
    });

    root.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && state.activeInfo) {
        state.activeInfo = null;
        syncInfoPanel();
        if (lastInfoBtn) lastInfoBtn.focus();
      }
    });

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
    svg.addEventListener("pointermove", (e) => { if (dragging) updateFromPointer(e); });
    svg.addEventListener("pointerup", () => { dragging = false; });
    svg.addEventListener("pointercancel", () => { dragging = false; });

    draw();
  }

  document.querySelectorAll("[data-dvh-app]").forEach(mountDVH);
})();
