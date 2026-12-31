/* ==========================================================================
   Project Page Interactive Synthetic Demos
   Zero dependencies | All records invented sample data
   ========================================================================== */

(() => {
  /* ------------------------------------------------------------------------
     1. LockLab — Synthetic Prop Comparison & Sorting Sandbox
     ------------------------------------------------------------------------ */
  function initLockLab() {
    const root = document.querySelector("[data-locklab-demo]");
    if (!root) return;

    const PRISTINE_ROWS = [
      { id: "p1", name: "Sample Player A", team: "North (Synthetic)", stat: "Points", line: 22.5, proj: 25.1, sources: 4, coverage: "Full" },
      { id: "p2", name: "Sample Player B", team: "Metro (Synthetic)", stat: "Points", line: 18.5, proj: 17.8, sources: 3, coverage: "Partial" },
      { id: "p3", name: "Sample Player C", team: "Coast (Synthetic)", stat: "Assists", line: 6.5, proj: 7.4, sources: 4, coverage: "Full" },
      { id: "p4", name: "Sample Player D", team: "Valley (Synthetic)", stat: "Rebounds", line: 9.5, proj: 10.6, sources: 4, coverage: "Full" },
      { id: "p5", name: "Sample Player E", team: "Peak (Synthetic)", stat: "Assists", line: 5.5, proj: 5.1, sources: 2, coverage: "Limited" },
      { id: "p6", name: "Sample Player F", team: "Harbor (Synthetic)", stat: "Rebounds", line: 7.5, proj: 8.2, sources: 3, coverage: "Partial" }
    ];

    let ROWS = PRISTINE_ROWS.map((r) => ({ ...r }));

    const state = {
      filter: "All",
      sortKey: "delta",
      sortDir: "desc"
    };

    const tbody = root.querySelector("[data-ll-body]");
    const status = root.querySelector("[data-ll-status]");
    const filterBtns = Array.from(root.querySelectorAll("[data-ll-filter]"));
    const sortBtns = Array.from(root.querySelectorAll("[data-ll-sort]"));
    const checkBtn = root.querySelector("[data-ll-check]");
    const checkOut = root.querySelector("[data-ll-check-out]");
    const resetBtn = root.querySelector("[data-ll-reset]");

    function render() {
      const filtered = ROWS
        .filter((r) => state.filter === "All" || r.stat === state.filter)
        .map((r) => ({ ...r, delta: +(r.proj - r.line).toFixed(1) }))
        .sort((a, b) => {
          const av = a[state.sortKey];
          const bv = b[state.sortKey];
          const cmp = typeof av === "string" ? av.localeCompare(bv) : av - bv;
          return state.sortDir === "asc" ? cmp : -cmp;
        });

      tbody.innerHTML = filtered
        .map((r) => {
          const deltaClass = r.delta >= 0 ? "badge-emerald" : "badge-rose";
          const deltaSign = r.delta >= 0 ? "+" : "";
          const covClass =
            r.coverage === "Full" ? "badge-cyan" : r.coverage === "Partial" ? "badge-amber" : "badge-rose";
          return `
            <tr>
              <td>
                <strong>${r.name}</strong>
                <div class="roi-sub">${r.team}</div>
              </td>
              <td><span class="tag">${r.stat}</span></td>
              <td>
                <label class="sr-only" for="ll-line-${r.id}">Edit ${r.name} line</label>
                <input id="ll-line-${r.id}" class="field-select mono" style="width:76px;padding:0.3rem 0.45rem;" type="number" step="0.5" value="${r.line}" data-ll-edit-line="${r.id}">
              </td>
              <td>
                <label class="sr-only" for="ll-proj-${r.id}">Edit ${r.name} sample projection</label>
                <input id="ll-proj-${r.id}" class="field-select mono" style="width:76px;padding:0.3rem 0.45rem;" type="number" step="0.5" value="${r.proj}" data-ll-edit-proj="${r.id}">
              </td>
              <td><span class="badge ${deltaClass} mono">${deltaSign}${r.delta.toFixed(1)}</span></td>
              <td><span class="badge ${covClass} mono">${r.sources}/4 · ${r.coverage}</span></td>
            </tr>
          `;
        })
        .join("");

      sortBtns.forEach((btn) => {
        const key = btn.getAttribute("data-ll-sort");
        btn.setAttribute(
          "aria-sort",
          key === state.sortKey ? (state.sortDir === "asc" ? "ascending" : "descending") : "none"
        );
      });

      status.textContent = `Showing ${filtered.length} editable sample rows · sorted by ${state.sortKey} (${state.sortDir})`;

      tbody.querySelectorAll("[data-ll-edit-line]").forEach((input) => {
        input.addEventListener("change", () => {
          const row = ROWS.find((r) => r.id === input.getAttribute("data-ll-edit-line"));
          const val = parseFloat(input.value);
          if (row && Number.isFinite(val)) row.line = val;
          render();
        });
      });
      tbody.querySelectorAll("[data-ll-edit-proj]").forEach((input) => {
        input.addEventListener("change", () => {
          const row = ROWS.find((r) => r.id === input.getAttribute("data-ll-edit-proj"));
          const val = parseFloat(input.value);
          if (row && Number.isFinite(val)) row.proj = val;
          render();
        });
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.getAttribute("data-ll-filter");
        filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        render();
      });
    });

    sortBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-ll-sort");
        if (state.sortKey === key) {
          state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
        } else {
          state.sortKey = key;
          state.sortDir = key === "name" ? "asc" : "desc";
        }
        render();
      });
    });

    if (checkBtn && checkOut) {
      checkBtn.addEventListener("click", () => {
        const validDeltas = ROWS.every((r) => Number.isFinite(r.proj - r.line));
        const flaggedGaps = ROWS.filter((r) => r.sources < 4).length;
        checkOut.innerHTML = `
          <span class="badge badge-emerald">Schema check: OK</span>
          <span class="badge badge-cyan">Delta math: ${validDeltas ? "Consistent" : "Error"}</span>
          <span class="badge badge-amber">Incomplete source rows flagged: ${flaggedGaps}</span>
          <div class="roi-sub" style="margin-top:0.45rem;">Synthetic client-side check over the sample table above — illustrative only.</div>
        `;
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        ROWS = PRISTINE_ROWS.map((r) => ({ ...r }));
        state.filter = "All";
        state.sortKey = "delta";
        state.sortDir = "desc";
        filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-ll-filter") === "All")));
        if (checkOut) checkOut.innerHTML = "";
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     2. THOTH iOS — Two-Phone Pairing Simulation Stepper
     ------------------------------------------------------------------------ */
  function initThoth() {
    const root = document.querySelector("[data-thoth-demo]");
    if (!root) return;

    const STEPS = [
      {
        title: "1. Discover",
        phoneA: "Advertising synthetic session ID",
        phoneB: "Scanning nearby simulator peers",
        badge: "Simulated Discovery",
        detail: "Phone A broadcasts a local pairing session inside the simulated environment. Phone B locates the candidate peer before any session state is accepted."
      },
      {
        title: "2. Handshake",
        phoneA: "Awaiting peer capability ack",
        phoneB: "Sent handshake payload (sim)",
        badge: "Handshake Active",
        detail: "Both simulated devices exchange session metadata and validate that the pairing protocol version matches before entering confirmation."
      },
      {
        title: "3. Confirm Code",
        phoneA: "Code displayed: 482-913 (synthetic)",
        phoneB: "Matching code confirmed",
        badge: "User Confirmation",
        detail: "A short confirmation code prevents accidental cross-pairing between nearby test instances. Confirmation unlocks the paired state transition."
      },
      {
        title: "4. Simulation Verified",
        phoneA: "Paired · Channel ready (sim)",
        phoneB: "Paired · Channel ready (sim)",
        badge: "Verified in Simulation",
        detail: "Both simulator endpoints show paired status cleanly. Scope note: this flow is verified in simulation; real-world field deployment is not claimed here."
      }
    ];

    const buttons = Array.from(root.querySelectorAll("[data-thoth-step]"));
    const phoneAEl = root.querySelector("[data-thoth-a]");
    const phoneBEl = root.querySelector("[data-thoth-b]");
    const badgeEl = root.querySelector("[data-thoth-badge]");
    const detailEl = root.querySelector("[data-thoth-detail]");
    const resetBtn = root.querySelector("[data-thoth-reset]");

    function select(index) {
      const s = STEPS[index];
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
      phoneAEl.textContent = s.phoneA;
      phoneBEl.textContent = s.phoneB;
      badgeEl.textContent = s.badge;
      detailEl.textContent = s.detail;
    }

    buttons.forEach((btn, idx) => btn.addEventListener("click", () => select(idx)));
    if (resetBtn) resetBtn.addEventListener("click", () => select(0));
    select(0);
  }

  /* ------------------------------------------------------------------------
     3. PaqMap — Phone + CarPlay Concept View Switcher
     ------------------------------------------------------------------------ */
  function initPaqMap() {
    const root = document.querySelector("[data-paqmap-demo]");
    if (!root) return;

    const MODES = {
      phone: {
        title: "Phone Companion Surface (Synthetic Concept)",
        cue: "Next synthetic turn in 0.4 mi · Right onto Ridge Ave",
        layout: "Compact portrait layout designed for quick pre-trip route glance and destination entry.",
        surfaceTag: "Phone View"
      },
      carplay: {
        title: "CarPlay Head-Unit Surface (Synthetic Concept)",
        cue: "Keep right at synthetic fork · Clear corridor indicator",
        layout: "High-contrast landscape template focusing on large typography, glanceable maneuver arrows, and minimal distraction.",
        surfaceTag: "CarPlay View"
      }
    };

    const buttons = Array.from(root.querySelectorAll("[data-pm-mode]"));
    const titleEl = root.querySelector("[data-pm-title]");
    const cueEl = root.querySelector("[data-pm-cue]");
    const layoutEl = root.querySelector("[data-pm-layout]");
    const tagEl = root.querySelector("[data-pm-tag]");
    const resetBtn = root.querySelector("[data-pm-reset]");

    function select(mode) {
      const m = MODES[mode];
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-pm-mode") === mode)));
      titleEl.textContent = m.title;
      cueEl.textContent = m.cue;
      layoutEl.textContent = m.layout;
      tagEl.textContent = m.surfaceTag;
    }

    buttons.forEach((btn) => btn.addEventListener("click", () => select(btn.getAttribute("data-pm-mode"))));
    if (resetBtn) resetBtn.addEventListener("click", () => select("phone"));
    select("phone");
  }

  /* ------------------------------------------------------------------------
     4. BugBite — Microphone QA State Inspector
     ------------------------------------------------------------------------ */
  function initBugBite() {
    const root = document.querySelector("[data-bugbite-demo]");
    if (!root) return;

    const STATES = {
      idle: {
        label: "Ready (Synthetic State)",
        badgeClass: "badge-cyan",
        meter: "Noise floor baseline (simulated)",
        percent: 16,
        note: "Input path initialized with permission check guard before starting capture."
      },
      capture: {
        label: "Capturing Sample",
        badgeClass: "badge-emerald",
        meter: "Active voice-band sweep (simulated)",
        percent: 58,
        note: "Verifies smooth buffer updates and clear visual indicator during internal beta testing."
      },
      clip: {
        label: "Peak / Clip Check",
        badgeClass: "badge-rose",
        meter: "High-amplitude spike alert (simulated)",
        percent: 92,
        note: "Highlights clipping threshold behavior so distortion cues remain legible under loud inputs."
      },
      device: {
        label: "Device QA Open",
        badgeClass: "badge-amber",
        meter: "Physical mic verification ongoing",
        percent: 40,
        note: "Important scope note: internal beta and microphone QA are underway — device QA is NOT marked complete."
      }
    };

    const buttons = Array.from(root.querySelectorAll("[data-bb-state]"));
    const labelEl = root.querySelector("[data-bb-label]");
    const meterEl = root.querySelector("[data-bb-meter]");
    const fillEl = root.querySelector("[data-bb-fill]");
    const noteEl = root.querySelector("[data-bb-note]");
    const sliderEl = root.querySelector("[data-bb-slider]");
    const resetBtn = root.querySelector("[data-bb-reset]");

    function select(key) {
      const s = STATES[key];
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-bb-state") === key)));
      labelEl.className = `badge ${s.badgeClass}`;
      labelEl.textContent = s.label;
      meterEl.textContent = s.meter;
      fillEl.style.width = `${s.percent}%`;
      noteEl.textContent = s.note;
      if (sliderEl) sliderEl.value = String(s.percent);
    }

    buttons.forEach((btn) => btn.addEventListener("click", () => select(btn.getAttribute("data-bb-state"))));

    if (sliderEl) {
      sliderEl.addEventListener("input", () => {
        const percent = parseInt(sliderEl.value, 10);
        buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
        fillEl.style.width = `${percent}%`;
        meterEl.textContent = "Manually set input level (editable)";
        noteEl.textContent = "Custom meter level set by hand — not tied to a preset state. Drag back to 0 or press Reset to return to the Ready state.";
      });
    }

    if (resetBtn) resetBtn.addEventListener("click", () => select("idle"));
    select("idle");
  }

  /* ------------------------------------------------------------------------
     5. WokBeta — Distinct Intake / Forecast / Settlement Explorer
     ------------------------------------------------------------------------ */
  function initWokBeta() {
    const root = document.querySelector("[data-wokbeta-demo]");
    if (!root) return;

    const STAGES = {
      intake: {
        summary: "Stage 1 — Intake: Raw synthetic pick messages are parsed into structured candidate entries and validated for required fields before tracking begins."
      },
      forecast: {
        summary: "Stage 2 — Forecast (Locked Pre-Event): Forecast records preserve what was projected before an event starts. They are intentionally immutable from settlement edits."
      },
      settlement: {
        summary: "Stage 3 — Settlement (Separate Record): After an event concludes, settlement appends the outcome separately so forecast history and final results never blur together."
      }
    };

    const buttons = Array.from(root.querySelectorAll("[data-wb-stage]"));
    const lanes = Array.from(root.querySelectorAll("[data-wb-lane]"));
    const summaryEl = root.querySelector("[data-wb-summary]");
    const resetBtn = root.querySelector("[data-wb-reset]");

    function select(key) {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-wb-stage") === key)));
      lanes.forEach((lane) => lane.classList.toggle("is-active", lane.getAttribute("data-wb-lane") === key));
      summaryEl.textContent = STAGES[key].summary;
    }

    buttons.forEach((btn) => btn.addEventListener("click", () => select(btn.getAttribute("data-wb-stage"))));
    if (resetBtn) resetBtn.addEventListener("click", () => select("intake"));
    select("intake");
  }

  /* ------------------------------------------------------------------------
     6. Parking-Ticket Prototype — Flow Audit & Standardization Stepper
     ------------------------------------------------------------------------ */
  function initParking() {
    const root = document.querySelector("[data-parking-demo]");
    if (!root) return;

    const STAGES = [
      {
        title: "Login",
        badge: "Auth Entry Audited",
        badgeClass: "badge-cyan",
        checks: [
          "Audited sign-in navigation targets and form-entry link continuity.",
          "Aligned mobile navigation drawer links so returning to login never hits a dead anchor.",
          "Standardized Bootstrap card, spacing, and button classes across auth views."
        ]
      },
      {
        title: "Dashboard",
        badge: "Overview Standardized",
        badgeClass: "badge-violet",
        checks: [
          "Audited summary dashboard cards and section anchor links across viewport sizes.",
          "Verified consistent Bootstrap navbar collapse behavior on mobile viewports.",
          "Confirmed quick links route cleanly to ticket search and recent details."
        ]
      },
      {
        title: "Ticket Search",
        badge: "Search Flow Checked",
        badgeClass: "badge-amber",
        checks: [
          "Audited ticket lookup path and fixed broken or inconsistent anchor links.",
          "Standardized Bootstrap input group and result card components for legibility.",
          "Validated mobile layout wrapping so search controls stay usable on narrow screens."
        ]
      },
      {
        title: "Details",
        badge: "Details View Audited",
        badgeClass: "badge-sky",
        checks: [
          "Checked ticket detail links connecting search results to the payment step.",
          "Unified Bootstrap typography, badge, and spacing utilities for consistent hierarchy.",
          "Reviewed back-navigation links between details, search, and dashboard."
        ]
      },
      {
        title: "Payment",
        badge: "Flow Validated With AI",
        badgeClass: "badge-emerald",
        checks: [
          "Audited the payment step end-to-end as the final stage of the user flow.",
          "Used AI assistance to debug flow glitches and validate anchor/link transitions.",
          "Maintained clear separation as a GitHub Classroom frontend prototype."
        ]
      }
    ];

    const buttons = Array.from(root.querySelectorAll("[data-pk-step]"));
    const titleEl = root.querySelector("[data-pk-title]");
    const badgeEl = root.querySelector("[data-pk-badge]");
    const listEl = root.querySelector("[data-pk-list]");
    const resetBtn = root.querySelector("[data-pk-reset]");

    function select(idx) {
      const s = STAGES[idx];
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === idx)));
      titleEl.textContent = `Stage ${idx + 1}: ${s.title}`;
      badgeEl.className = `badge ${s.badgeClass}`;
      badgeEl.textContent = s.badge;
      listEl.innerHTML = s.checks
        .map((item) => `<li><span class="check-icon" aria-hidden="true">✓</span><span>${item}</span></li>`)
        .join("");
    }

    buttons.forEach((btn, idx) => btn.addEventListener("click", () => select(idx)));
    if (resetBtn) resetBtn.addEventListener("click", () => select(0));
    select(0);
  }

  /* ------------------------------------------------------------------------
     7. Patriot Gutter Solutions — Home Exterior Color Visualizer
     ------------------------------------------------------------------------ */
  function initPatriotGutter() {
    const root = document.querySelector("[data-patriot-demo]");
    if (!root) return;

    const SIDING = [
      { id: "coastal-gray", name: "Coastal Gray", hex: "#8a97a3" },
      { id: "warm-taupe", name: "Warm Taupe", hex: "#a9957c" },
      { id: "soft-white", name: "Soft White", hex: "#eef0ea" },
      { id: "slate-blue", name: "Slate Blue", hex: "#5b7083" },
      { id: "deep-charcoal", name: "Deep Charcoal", hex: "#33363b" }
    ];
    const TRIM = [
      { id: "bright-white", name: "Bright White", hex: "#f7f9fb" },
      { id: "charcoal-trim", name: "Charcoal", hex: "#2c2f33" },
      { id: "sand-trim", name: "Sand", hex: "#d8c9a8" }
    ];
    const GUTTER = [
      { id: "mill-white", name: "Mill White", hex: "#eceef1" },
      { id: "clay", name: "Clay", hex: "#a9663f" },
      { id: "black-gutter", name: "Black", hex: "#1f2125" },
      { id: "bronze", name: "Bronze", hex: "#5b4330" }
    ];

    const DEFAULT = { siding: "coastal-gray", trim: "bright-white", gutter: "mill-white", style: "kstyle" };
    const state = { ...DEFAULT };

    const houseStage = root.querySelector("[data-pg-house]");
    const readout = root.querySelector("[data-pg-readout]");
    const resetBtn = root.querySelector("[data-pg-reset]");
    const styleBtns = Array.from(root.querySelectorAll("[data-pg-style]"));

    function find(list, id) {
      return list.find((item) => item.id === id);
    }

    function gutterShape(colorHex) {
      if (state.style === "halfround") {
        return `
          <path d="M70 92 H330" stroke="${colorHex}" stroke-width="10" stroke-linecap="round"/>
          <path d="M70 92 a8 8 0 0 0 16 0" fill="${colorHex}"/>
          <path d="M314 92 a8 8 0 0 0 16 0" fill="${colorHex}"/>
        `;
      }
      return `<rect x="66" y="86" width="268" height="14" rx="3" fill="${colorHex}"/>`;
    }

    function renderHouse() {
      const siding = find(SIDING, state.siding);
      const trim = find(TRIM, state.trim);
      const gutter = find(GUTTER, state.gutter);

      houseStage.innerHTML = `
        <svg viewBox="0 0 400 300" role="img" aria-label="Sample house illustration with siding color ${siding.name}, trim color ${trim.name}, and ${gutter.name} ${state.style === "halfround" ? "half-round" : "K-style"} gutters">
          <rect width="400" height="300" fill="#0a0f1d"/>
          <path d="M40 100 L200 24 L360 100 Z" fill="#30343a"/>
          ${gutterShape(gutter.hex)}
          <rect x="70" y="100" width="260" height="150" fill="${siding.hex}"/>
          <rect x="70" y="100" width="260" height="150" fill="none" stroke="${trim.hex}" stroke-width="6"/>
          <rect x="96" y="128" width="54" height="54" fill="#bcd4e6" stroke="${trim.hex}" stroke-width="6"/>
          <rect x="250" y="128" width="54" height="54" fill="#bcd4e6" stroke="${trim.hex}" stroke-width="6"/>
          <rect x="178" y="150" width="44" height="100" fill="#1d232c" stroke="${trim.hex}" stroke-width="6"/>
          <circle cx="210" cy="200" r="3" fill="${trim.hex}"/>
          <rect x="40" y="250" width="320" height="10" fill="#1a1f28"/>
        </svg>
      `;

      readout.innerHTML = `
        Siding: <strong>${siding.name}</strong> · Trim: <strong>${trim.name}</strong> · Gutters: <strong>${gutter.name}</strong>
        (<span class="mono">${state.style === "halfround" ? "half-round" : "K-style"}</span>)
      `;

      root.querySelectorAll("[data-pg-swatch]").forEach((btn) => {
        const group = btn.getAttribute("data-pg-group");
        const id = btn.getAttribute("data-pg-swatch");
        btn.setAttribute("aria-pressed", String(state[group] === id));
      });
      styleBtns.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-pg-style") === state.style));
      });
    }

    function buildSwatchRow(group, items) {
      const container = root.querySelector(`[data-pg-swatch-row="${group}"]`);
      if (!container) return;
      container.innerHTML = items
        .map(
          (item) => `
            <button type="button" class="swatch-btn" style="background:${item.hex};" data-pg-group="${group}" data-pg-swatch="${item.id}" aria-pressed="${state[group] === item.id}" aria-label="Set ${group} color to ${item.name}" title="${item.name}"></button>
          `
        )
        .join("");
      container.querySelectorAll("[data-pg-swatch]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state[btn.getAttribute("data-pg-group")] = btn.getAttribute("data-pg-swatch");
          renderHouse();
        });
      });
    }

    buildSwatchRow("siding", SIDING);
    buildSwatchRow("trim", TRIM);
    buildSwatchRow("gutter", GUTTER);

    styleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.style = btn.getAttribute("data-pg-style");
        renderHouse();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        Object.assign(state, DEFAULT);
        root.querySelectorAll("[data-pg-swatch]").forEach((btn) => {
          btn.setAttribute("aria-pressed", String(state[btn.getAttribute("data-pg-group")] === btn.getAttribute("data-pg-swatch")));
        });
        renderHouse();
      });
    }

    renderHouse();
  }

  /* ------------------------------------------------------------------------
     8. Seedful — Today Check-In Care Log
     ------------------------------------------------------------------------ */
  function initSeedful() {
    const root = document.querySelector("[data-seedful-demo]");
    if (!root) return;

    const PLANTS = [
      { id: "pothos", name: "Sample Pothos", species: "Epipremnum aureum (sample)", everyDays: 7 },
      { id: "succulent", name: "Sample Succulent", species: "Echeveria sp. (sample)", everyDays: 14 },
      { id: "fern", name: "Sample Fern", species: "Nephrolepis sp. (sample)", everyDays: 3 }
    ];
    const PRISTINE_LOG = [
      { plantId: "pothos", day: 1, soil: "Moist", watered: true, note: "New leaf unfurling near the stake." }
    ];

    const state = {
      selected: "pothos",
      day: 2,
      log: PRISTINE_LOG.map((e) => ({ ...e }))
    };

    const pickerEl = root.querySelector("[data-sf-picker]");
    const soilSelect = root.querySelector("[data-sf-soil]");
    const wateredCheck = root.querySelector("[data-sf-watered]");
    const noteInput = root.querySelector("[data-sf-note]");
    const logBtn = root.querySelector("[data-sf-log]");
    const feedEl = root.querySelector("[data-sf-feed]");
    const reminderEl = root.querySelector("[data-sf-reminder]");
    const dayEl = root.querySelector("[data-sf-day]");
    const resetBtn = root.querySelector("[data-sf-reset]");

    function plant(id) {
      return PLANTS.find((p) => p.id === id);
    }

    function renderPicker() {
      pickerEl.innerHTML = PLANTS.map(
        (p) => `
          <button type="button" class="plant-card" data-sf-plant="${p.id}" aria-pressed="${state.selected === p.id}">
            <strong>${p.name}</strong>
            <span>${p.species}</span>
            <span>Water every ${p.everyDays} days</span>
          </button>
        `
      ).join("");
      pickerEl.querySelectorAll("[data-sf-plant]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selected = btn.getAttribute("data-sf-plant");
          render();
        });
      });
    }

    function renderFeed() {
      const entries = state.log
        .filter((e) => e.plantId === state.selected)
        .slice()
        .sort((a, b) => b.day - a.day);

      if (entries.length === 0) {
        feedEl.innerHTML = `<div class="care-log-empty">No check-ins logged yet for ${plant(state.selected).name}. Log today's observation below.</div>`;
        return;
      }

      feedEl.innerHTML = entries
        .map(
          (e) => `
            <div class="care-log-entry">
              <strong>Day ${e.day}</strong> · Soil: ${e.soil}${e.watered ? " · Watered" : ""}
              ${e.note ? `<div style="margin-top:0.25rem;">${e.note}</div>` : ""}
            </div>
          `
        )
        .join("");
    }

    function renderReminder() {
      const p = plant(state.selected);
      const wateredEntries = state.log.filter((e) => e.plantId === p.id && e.watered).sort((a, b) => b.day - a.day);
      if (wateredEntries.length === 0) {
        reminderEl.textContent = `No watering logged yet for ${p.name}. Reminder interval: every ${p.everyDays} days.`;
        return;
      }
      const lastWateredDay = wateredEntries[0].day;
      const dueDay = lastWateredDay + p.everyDays;
      const daysLeft = dueDay - state.day;
      reminderEl.textContent =
        daysLeft <= 0
          ? `${p.name} is due for watering now (sample reminder — last watered Day ${lastWateredDay}).`
          : `${p.name} next watering reminder: around Day ${dueDay} (in ${daysLeft} sample day${daysLeft === 1 ? "" : "s"}).`;
    }

    function render() {
      renderPicker();
      renderFeed();
      renderReminder();
      if (dayEl) dayEl.textContent = `Day ${state.day} (sample)`;
    }

    if (logBtn) {
      logBtn.addEventListener("click", () => {
        state.log.push({
          plantId: state.selected,
          day: state.day,
          soil: soilSelect.value,
          watered: wateredCheck.checked,
          note: noteInput.value.trim().replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
        });
        state.day += 1;
        noteInput.value = "";
        wateredCheck.checked = false;
        render();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.selected = "pothos";
        state.day = 2;
        state.log = PRISTINE_LOG.map((e) => ({ ...e }));
        soilSelect.value = "Moist";
        wateredCheck.checked = false;
        noteInput.value = "";
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     9. PAX Construction — Project & Service Chooser
     ------------------------------------------------------------------------ */
  function initPaxConstruction() {
    const root = document.querySelector("[data-pax-demo]");
    if (!root) return;

    const SERVICES = {
      remodeling: {
        label: "Remodeling",
        icon: "#f97316",
        scopes: {
          small: { scope: ["Single room refresh", "New flooring and paint", "Fixture swaps"], range: "1–2 sample weeks" },
          medium: { scope: ["Kitchen or bath remodel", "Layout-neutral plumbing/electrical updates", "Custom cabinetry"], range: "3–6 sample weeks" },
          large: { scope: ["Whole-floor remodel", "Structural and MEP coordination", "Full finish selection package"], range: "8–14 sample weeks" }
        }
      },
      additions: {
        label: "Additions",
        icon: "#fb923c",
        scopes: {
          small: { scope: ["Small bump-out", "Single-room addition footprint", "Matching exterior finishes"], range: "3–5 sample weeks" },
          medium: { scope: ["Multi-room addition", "New foundation section", "Roof tie-in"], range: "6–10 sample weeks" },
          large: { scope: ["Second-story addition", "Full structural engineering review", "Whole-house systems upgrade"], range: "12–20 sample weeks" }
        }
      },
      roofing: {
        label: "Roofing",
        icon: "#fdba74",
        scopes: {
          small: { scope: ["Spot repair", "Flashing replacement", "Gutter tie-in check"], range: "1–2 sample days" },
          medium: { scope: ["Full re-roof, single-family", "Decking inspection and repair", "Ventilation upgrade"], range: "3–5 sample days" },
          large: { scope: ["Multi-structure re-roof", "Full tear-off with decking replacement", "Extended warranty inspection"], range: "1–2 sample weeks" }
        }
      },
      decks: {
        label: "Decks & Patios",
        icon: "#facc15",
        scopes: {
          small: { scope: ["Small deck or patio pad", "Standard railing package", "Basic landscaping tie-in"], range: "3–6 sample days" },
          medium: { scope: ["Multi-level deck", "Built-in seating or pergola", "Drainage grading"], range: "2–3 sample weeks" },
          large: { scope: ["Full outdoor living space", "Outdoor kitchen rough-in", "Lighting and structural engineering"], range: "4–6 sample weeks" }
        }
      }
    };

    const DEFAULT = { service: "remodeling", scale: "medium" };
    const state = { ...DEFAULT };

    const serviceBtns = Array.from(root.querySelectorAll("[data-pax-service]"));
    const scaleBtns = Array.from(root.querySelectorAll("[data-pax-scale]"));
    const summaryEl = root.querySelector("[data-pax-summary]");
    const iconEl = root.querySelector("[data-pax-icon]");
    const resetBtn = root.querySelector("[data-pax-reset]");

    function render() {
      const svc = SERVICES[state.service];
      const scope = svc.scopes[state.scale];

      serviceBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-pax-service") === state.service)));
      scaleBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-pax-scale") === state.scale)));

      summaryEl.innerHTML = `
        <h4 style="margin:0 0 0.5rem;font-size:0.9rem;">${svc.label} · ${state.scale[0].toUpperCase()}${state.scale.slice(1)} scale</h4>
        <ul class="check-list" style="margin-bottom:0.7rem;">
          ${scope.scope.map((item) => `<li><span class="check-icon" aria-hidden="true">✓</span><span>${item}</span></li>`).join("")}
        </ul>
        <div class="roi-sub">Illustrative sample timeline: <strong style="color:var(--text-primary);">${scope.range}</strong> — not a quote.</div>
      `;

      if (iconEl) {
        iconEl.innerHTML = `
          <svg viewBox="0 0 160 110" role="img" aria-label="Illustrative synthetic icon representing the ${svc.label} service">
            <rect width="160" height="110" fill="#0a0f1d"/>
            <path d="M24 70 L80 28 L136 70 Z" fill="none" stroke="${svc.icon}" stroke-width="4"/>
            <rect x="40" y="70" width="80" height="26" fill="none" stroke="${svc.icon}" stroke-width="4"/>
            <rect x="72" y="76" width="16" height="20" fill="${svc.icon}" opacity="0.5"/>
          </svg>
        `;
      }
    }

    serviceBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.service = btn.getAttribute("data-pax-service");
        render();
      });
    });
    scaleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.scale = btn.getAttribute("data-pax-scale");
        render();
      });
    });
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        Object.assign(state, DEFAULT);
        render();
      });
    }

    render();
  }

  initLockLab();
  initThoth();
  initPaqMap();
  initBugBite();
  initWokBeta();
  initParking();
  initPatriotGutter();
  initSeedful();
  initPaxConstruction();
})();
