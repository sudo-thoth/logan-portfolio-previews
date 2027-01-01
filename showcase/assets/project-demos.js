/* ==========================================================================
   Project Page Interactive Synthetic Demos (v2)
   100% offline, zero dependencies, editable local sample state + reset
   ========================================================================== */

(() => {
  function loadState(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback();
    } catch (_) {
      return fallback();
    }
  }

  function saveState(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage errors (e.g., private file:// restrictions)
    }
  }

  function clearState(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (_) {
      // Ignore
    }
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (ch) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
    ));
  }

  /* ------------------------------------------------------------------------
     1. LockLab — Editable Prop Comparison, Sorting & Coverage Sandbox
     ------------------------------------------------------------------------ */
  function initLockLab() {
    const root = document.querySelector("[data-locklab-demo]");
    if (!root) return;

    const KEY = "lt_v2_locklab";
    const defaultRows = () => [
      { id: "p1", name: "Sample Player A", team: "North (Synthetic)", stat: "Points", line: 22.5, proj: 25.1, sources: 4 },
      { id: "p2", name: "Sample Player B", team: "Metro (Synthetic)", stat: "Points", line: 18.5, proj: 17.8, sources: 3 },
      { id: "p3", name: "Sample Player C", team: "Coast (Synthetic)", stat: "Assists", line: 6.5, proj: 7.4, sources: 4 },
      { id: "p4", name: "Sample Player D", team: "Valley (Synthetic)", stat: "Rebounds", line: 9.5, proj: 10.6, sources: 4 },
      { id: "p5", name: "Sample Player E", team: "Peak (Synthetic)", stat: "Assists", line: 5.5, proj: 5.1, sources: 2 },
      { id: "p6", name: "Sample Player F", team: "Harbor (Synthetic)", stat: "Rebounds", line: 7.5, proj: 8.2, sources: 3 }
    ];

    let rows = loadState(KEY, defaultRows);
    const state = { filter: "All", sortKey: "delta", sortDir: "desc" };

    const tbody = root.querySelector("[data-ll-body]");
    const status = root.querySelector("[data-ll-status]");
    const filterBtns = Array.from(root.querySelectorAll("[data-ll-filter]"));
    const sortBtns = Array.from(root.querySelectorAll("[data-ll-sort]"));
    const checkBtn = root.querySelector("[data-ll-check]");
    const checkOut = root.querySelector("[data-ll-check-out]");
    const resetBtn = root.querySelector("[data-ll-reset]");
    const addBtn = root.querySelector("[data-ll-add]");
    const addName = root.querySelector("[data-ll-name]");
    const addStat = root.querySelector("[data-ll-stat]");
    const addLine = root.querySelector("[data-ll-line]");
    const addProj = root.querySelector("[data-ll-proj]");

    function coverageLabel(s) {
      return s >= 4 ? "Full" : s === 3 ? "Partial" : "Limited";
    }

    function render() {
      saveState(KEY, rows);
      const filtered = rows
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
          const cov = coverageLabel(r.sources);
          const deltaClass = r.delta >= 0 ? "badge-emerald" : "badge-rose";
          const covClass = cov === "Full" ? "badge-cyan" : cov === "Partial" ? "badge-amber" : "badge-rose";
          return `
            <tr>
              <td><strong>${esc(r.name)}</strong><div class="roi-sub">${esc(r.team)}</div></td>
              <td><span class="tag">${esc(r.stat)}</span></td>
              <td class="mono">${r.line.toFixed(1)}</td>
              <td class="mono">
                <div style="display:inline-flex;align-items:center;gap:0.35rem;">
                  <button type="button" class="btn-mini" data-ll-adj="${esc(r.id)}" data-ll-step="-0.5" aria-label="Decrease projection for ${esc(r.name)}">−</button>
                  <strong>${r.proj.toFixed(1)}</strong>
                  <button type="button" class="btn-mini" data-ll-adj="${esc(r.id)}" data-ll-step="0.5" aria-label="Increase projection for ${esc(r.name)}">+</button>
                </div>
              </td>
              <td><span class="badge ${deltaClass} mono">${r.delta >= 0 ? "+" : ""}${r.delta.toFixed(1)}</span></td>
              <td>
                <button type="button" class="badge ${covClass} mono" style="cursor:pointer;" data-ll-cov="${esc(r.id)}" title="Click to cycle synthetic source count">${r.sources}/4 · ${cov}</button>
              </td>
            </tr>
          `;
        })
        .join("");

      tbody.querySelectorAll("[data-ll-adj]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = rows.find((x) => x.id === btn.getAttribute("data-ll-adj"));
          if (!target) return;
          const step = parseFloat(btn.getAttribute("data-ll-step"));
          target.proj = Math.max(0, +(target.proj + step).toFixed(1));
          render();
        });
      });

      tbody.querySelectorAll("[data-ll-cov]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = rows.find((x) => x.id === btn.getAttribute("data-ll-cov"));
          if (!target) return;
          target.sources = target.sources >= 4 ? 1 : target.sources + 1;
          render();
        });
      });

      sortBtns.forEach((btn) => {
        const key = btn.getAttribute("data-ll-sort");
        btn.setAttribute("aria-sort", key === state.sortKey ? (state.sortDir === "asc" ? "ascending" : "descending") : "none");
      });

      status.textContent = `Showing ${filtered.length} of ${rows.length} synthetic rows · sorted by ${state.sortKey} (${state.sortDir})`;
    }

    filterBtns.forEach((btn) => btn.addEventListener("click", () => {
      state.filter = btn.getAttribute("data-ll-filter");
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      render();
    }));

    sortBtns.forEach((btn) => btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-ll-sort");
      if (state.sortKey === key) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
      else { state.sortKey = key; state.sortDir = key === "name" ? "asc" : "desc"; }
      render();
    }));

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const name = (addName.value || "").trim() || `Sample Player ${String.fromCharCode(65 + (rows.length % 26))}`;
        const line = parseFloat(addLine.value);
        const proj = parseFloat(addProj.value);
        rows.push({
          id: `custom-${Date.now()}`,
          name,
          team: "Custom (Local)",
          stat: addStat.value,
          line: Number.isFinite(line) ? line : 10.5,
          proj: Number.isFinite(proj) ? proj : 11.5,
          sources: 3
        });
        addName.value = "";
        render();
      });
    }

    if (checkBtn && checkOut) {
      checkBtn.addEventListener("click", () => {
        const validDeltas = rows.every((r) => Number.isFinite(r.proj - r.line));
        const flaggedGaps = rows.filter((r) => r.sources < 4).length;
        checkOut.innerHTML = `
          <span class="badge badge-emerald">Schema check: OK (${rows.length} rows)</span>
          <span class="badge badge-cyan">Delta math: ${validDeltas ? "Consistent" : "Error"}</span>
          <span class="badge badge-amber">Incomplete source rows flagged: ${flaggedGaps}</span>
          <div class="roi-sub" style="width:100%;margin-top:0.2rem;">Synthetic client-side check over your current editable sample table.</div>
        `;
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        clearState(KEY);
        rows = defaultRows();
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
     2. THOTH iOS — Editable Two-Phone Pairing Simulation Stepper
     ------------------------------------------------------------------------ */
  function initThoth() {
    const root = document.querySelector("[data-thoth-demo]");
    if (!root) return;

    const KEY = "lt_v2_thoth";
    const defaults = () => ({ step: 0, codeA: "482-913", codeB: "482-913", labelA: "Phone A (Sim)", labelB: "Phone B (Sim)" });
    let data = loadState(KEY, defaults);

    const buttons = Array.from(root.querySelectorAll("[data-thoth-step]"));
    const phoneAEl = root.querySelector("[data-thoth-a]");
    const phoneBEl = root.querySelector("[data-thoth-b]");
    const badgeEl = root.querySelector("[data-thoth-badge]");
    const detailEl = root.querySelector("[data-thoth-detail]");
    const codeAInput = root.querySelector("[data-thoth-code-a]");
    const codeBInput = root.querySelector("[data-thoth-code-b]");
    const matchOut = root.querySelector("[data-thoth-match]");
    const resetBtn = root.querySelector("[data-thoth-reset]");

    function render() {
      saveState(KEY, data);
      const matched = data.codeA.trim() !== "" && data.codeA.trim() === data.codeB.trim();
      const STEPS = [
        {
          phoneA: "Advertising synthetic session ID",
          phoneB: "Scanning nearby simulator peers",
          badge: "Simulated Discovery",
          detail: "Phone A broadcasts a local pairing session inside the simulated environment. Phone B locates the candidate peer before any session state is accepted."
        },
        {
          phoneA: "Awaiting peer capability ack",
          phoneB: "Sent handshake payload (sim)",
          badge: "Handshake Active",
          detail: "Both simulated devices exchange session metadata and verify that the pairing protocol version matches before entering confirmation."
        },
        {
          phoneA: `Code displayed: ${data.codeA || "—"} (synthetic)`,
          phoneB: `Entered code: ${data.codeB || "—"} (${matched ? "matched" : "mismatch"})`,
          badge: matched ? "Code Match OK" : "Code Mismatch",
          detail: matched
            ? "Matching confirmation code clears accidental cross-pairing. Proceed to Step 4 to inspect the paired state."
            : "Mismatch caught! Simulated pairing refuses to advance until both endpoints share the exact confirmation code."
        },
        {
          phoneA: matched ? "Paired · Channel ready (sim)" : "Blocked · Awaiting valid code",
          phoneB: matched ? "Paired · Channel ready (sim)" : "Blocked · Awaiting valid code",
          badge: matched ? "Verified in Simulation" : "Pairing Blocked",
          detail: matched
            ? "Both simulator endpoints show paired status cleanly. Scope note: this flow is verified in simulation; real-world field deployment is not claimed here."
            : "Because the synthetic confirmation codes do not match, pairing stays blocked rather than silently succeeding."
        }
      ];

      const s = STEPS[data.step] || STEPS[0];
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === data.step)));
      phoneAEl.textContent = s.phoneA;
      phoneBEl.textContent = s.phoneB;
      badgeEl.textContent = s.badge;
      badgeEl.className = `badge ${matched || data.step < 2 ? "badge-cyan" : "badge-rose"}`;
      detailEl.textContent = s.detail;
      if (codeAInput) codeAInput.value = data.codeA;
      if (codeBInput) codeBInput.value = data.codeB;
      if (matchOut) {
        matchOut.innerHTML = matched
          ? `<span class="badge badge-emerald">Codes match (${esc(data.codeA)})</span>`
          : `<span class="badge badge-rose">Mismatch — pairing guarded</span>`;
      }
    }

    buttons.forEach((btn, idx) => btn.addEventListener("click", () => { data.step = idx; render(); }));
    if (codeAInput) codeAInput.addEventListener("input", () => { data.codeA = codeAInput.value; render(); });
    if (codeBInput) codeBInput.addEventListener("input", () => { data.codeB = codeBInput.value; render(); });
    if (resetBtn) resetBtn.addEventListener("click", () => { clearState(KEY); data = defaults(); render(); });

    render();
  }

  /* ------------------------------------------------------------------------
     3. PaqMap — Editable Phone + CarPlay Concept Switcher
     ------------------------------------------------------------------------ */
  function initPaqMap() {
    const root = document.querySelector("[data-paqmap-demo]");
    if (!root) return;

    const KEY = "lt_v2_paqmap";
    const defaults = () => ({ mode: "phone", destination: "Harbor Park (Synthetic)", routePref: "Standard" });
    let data = loadState(KEY, defaults);

    const buttons = Array.from(root.querySelectorAll("[data-pm-mode]"));
    const titleEl = root.querySelector("[data-pm-title]");
    const cueEl = root.querySelector("[data-pm-cue]");
    const layoutEl = root.querySelector("[data-pm-layout]");
    const tagEl = root.querySelector("[data-pm-tag]");
    const destInput = root.querySelector("[data-pm-dest]");
    const prefSelect = root.querySelector("[data-pm-pref]");
    const resetBtn = root.querySelector("[data-pm-reset]");

    function render() {
      saveState(KEY, data);
      const isPhone = data.mode === "phone";
      const dest = (data.destination || "Synthetic Destination").trim();
      const routeNote = {
        Standard: "Balanced sample corridor",
        Scenic: "Coastal concept bypass",
        "Avoid Highway": "Surface-street concept route"
      }[data.routePref] || "Sample corridor";

      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-pm-mode") === data.mode)));
      titleEl.textContent = isPhone
        ? `Phone Companion → ${dest}`
        : `CarPlay Head-Unit → ${dest}`;
      cueEl.textContent = isPhone
        ? `${routeNote} · Next synthetic turn in 0.4 mi · Right onto Ridge Ave`
        : `${routeNote} · Keep right at synthetic fork · Clear corridor indicator`;
      layoutEl.textContent = isPhone
        ? "Compact portrait layout designed for quick pre-trip route glance and destination editing."
        : "High-contrast landscape template focusing on large typography, glanceable maneuver arrows, and minimal distraction.";
      tagEl.textContent = isPhone ? "Phone View" : "CarPlay View";
      if (destInput && destInput.value !== data.destination) destInput.value = data.destination;
      if (prefSelect) prefSelect.value = data.routePref;
    }

    buttons.forEach((btn) => btn.addEventListener("click", () => { data.mode = btn.getAttribute("data-pm-mode"); render(); }));
    if (destInput) destInput.addEventListener("input", () => { data.destination = destInput.value; render(); });
    if (prefSelect) prefSelect.addEventListener("change", () => { data.routePref = prefSelect.value; render(); });
    if (resetBtn) resetBtn.addEventListener("click", () => { clearState(KEY); data = defaults(); render(); });

    render();
  }

  /* ------------------------------------------------------------------------
     4. BugBite — Editable Microphone QA State Inspector
     ------------------------------------------------------------------------ */
  function initBugBite() {
    const root = document.querySelector("[data-bugbite-demo]");
    if (!root) return;

    const KEY = "lt_v2_bugbite";
    const defaults = () => ({
      stateKey: "idle",
      gain: 22,
      note: "Observing internal beta capture indicator under quiet ambient noise.",
      checks: { perm: true, meter: true, clip: false, device: false }
    });
    let data = loadState(KEY, defaults);

    const STATES = {
      idle: { label: "Ready (Synthetic State)", badgeClass: "badge-cyan", meter: "Noise floor baseline (simulated)", gain: 18, note: "Input path initialized with permission check guard before starting capture." },
      capture: { label: "Capturing Sample", badgeClass: "badge-emerald", meter: "Active voice-band sweep (simulated)", gain: 58, note: "Verifies smooth buffer updates and clear visual indicator during internal beta testing." },
      clip: { label: "Peak / Clip Check", badgeClass: "badge-rose", meter: "High-amplitude spike alert (simulated)", gain: 92, note: "Highlights clipping threshold behavior so distortion cues remain legible under loud inputs." },
      device: { label: "Device QA Open", badgeClass: "badge-amber", meter: "Physical mic verification ongoing", gain: 42, note: "Important scope note: internal beta and microphone QA are underway — physical device QA remains open." }
    };

    const buttons = Array.from(root.querySelectorAll("[data-bb-state]"));
    const labelEl = root.querySelector("[data-bb-label]");
    const meterEl = root.querySelector("[data-bb-meter]");
    const fillEl = root.querySelector("[data-bb-fill]");
    const noteEl = root.querySelector("[data-bb-note]");
    const gainSlider = root.querySelector("[data-bb-gain]");
    const gainVal = root.querySelector("[data-bb-gain-val]");
    const qaNote = root.querySelector("[data-bb-user-note]");
    const checkInputs = Array.from(root.querySelectorAll("[data-bb-check]"));
    const resetBtn = root.querySelector("[data-bb-reset]");

    function render() {
      saveState(KEY, data);
      const s = STATES[data.stateKey] || STATES.idle;
      const isClipping = data.gain >= 85;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-bb-state") === data.stateKey)));
      labelEl.className = `badge ${isClipping ? "badge-rose" : s.badgeClass}`;
      labelEl.textContent = isClipping ? "Clip Warning (>=85%)" : s.label;
      meterEl.textContent = isClipping ? `Peak threshold exceeded (${data.gain}% simulated)` : s.meter;
      fillEl.style.width = `${data.gain}%`;
      noteEl.textContent = s.note;
      if (gainSlider) gainSlider.value = String(data.gain);
      if (gainVal) gainVal.textContent = `${data.gain}%`;
      if (qaNote && qaNote.value !== data.note) qaNote.value = data.note;
      checkInputs.forEach((cb) => {
        const id = cb.getAttribute("data-bb-check");
        cb.checked = Boolean(data.checks[id]);
      });
    }

    buttons.forEach((btn) => btn.addEventListener("click", () => {
      data.stateKey = btn.getAttribute("data-bb-state");
      data.gain = STATES[data.stateKey].gain;
      render();
    }));
    if (gainSlider) gainSlider.addEventListener("input", () => { data.gain = parseInt(gainSlider.value, 10); render(); });
    if (qaNote) qaNote.addEventListener("input", () => { data.note = qaNote.value; saveState(KEY, data); });
    checkInputs.forEach((cb) => cb.addEventListener("change", () => {
      data.checks[cb.getAttribute("data-bb-check")] = cb.checked;
      render();
    }));
    if (resetBtn) resetBtn.addEventListener("click", () => { clearState(KEY); data = defaults(); render(); });

    render();
  }

  /* ------------------------------------------------------------------------
     5. LockLab Discord bot — Editable Intake / Forecast / Settlement Log
     ------------------------------------------------------------------------ */
  function initDiscordWorkflow() {
    const root = document.querySelector("[data-wokbeta-demo]");
    if (!root) return;

    const KEY = "lt_v2_wokbeta";
    const defaults = () => ({
      activeStage: "intake",
      entries: [
        { id: "SYN-104", event: "Match A (Synthetic)", pick: "Team North +2.5 (Sample)", forecastLocked: true, settlement: "Pending" }
      ]
    });
    let data = loadState(KEY, defaults);

    const STAGES = {
      intake: "Stage 1 — Intake: Raw synthetic pick messages are parsed into structured candidate entries and validated for required fields before tracking begins.",
      forecast: "Stage 2 — Forecast (Locked Pre-Event): Forecast records preserve what was projected before an event starts. They are intentionally immutable from settlement edits.",
      settlement: "Stage 3 — Settlement (Separate Record): After an event concludes, settlement appends the outcome separately so forecast history and final results never blur together."
    };

    const buttons = Array.from(root.querySelectorAll("[data-wb-stage]"));
    const lanes = Array.from(root.querySelectorAll("[data-wb-lane]"));
    const summaryEl = root.querySelector("[data-wb-summary]");
    const intakeList = root.querySelector("[data-wb-intake-list]");
    const forecastList = root.querySelector("[data-wb-forecast-list]");
    const settlementList = root.querySelector("[data-wb-settlement-list]");
    const eventInput = root.querySelector("[data-wb-event]");
    const pickInput = root.querySelector("[data-wb-pick]");
    const addBtn = root.querySelector("[data-wb-add]");
    const resetBtn = root.querySelector("[data-wb-reset]");

    function render() {
      saveState(KEY, data);
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-wb-stage") === data.activeStage)));
      lanes.forEach((lane) => lane.classList.toggle("is-active", lane.getAttribute("data-wb-lane") === data.activeStage));
      summaryEl.textContent = STAGES[data.activeStage];

      if (intakeList) {
        intakeList.innerHTML = data.entries.map((e) => `
          <div style="margin-bottom:0.55rem;padding-bottom:0.5rem;border-bottom:1px solid rgba(148,163,184,0.14);">
            <div class="mono" style="font-size:0.78rem;color:var(--text-primary);"><strong>${esc(e.id)}</strong> · ${esc(e.event)}</div>
            <div class="roi-sub">${esc(e.pick)}</div>
            ${!e.forecastLocked ? `<button type="button" class="btn-mini" style="margin-top:0.3rem;" data-wb-lock="${esc(e.id)}">Lock Forecast →</button>` : `<span class="badge badge-sky" style="margin-top:0.25rem;">Queued</span>`}
          </div>
        `).join("");
      }

      if (forecastList) {
        const locked = data.entries.filter((e) => e.forecastLocked);
        forecastList.innerHTML = locked.length
          ? locked.map((e) => `
            <div style="margin-bottom:0.55rem;padding-bottom:0.5rem;border-bottom:1px solid rgba(148,163,184,0.14);">
              <div class="mono" style="font-size:0.78rem;color:#e9d5ff;"><strong>${esc(e.id)}</strong> · Immutable</div>
              <div class="roi-sub">${esc(e.pick)}</div>
            </div>
          `).join("")
          : `<div class="roi-sub">No forecasts locked yet.</div>`;
      }

      if (settlementList) {
        const locked = data.entries.filter((e) => e.forecastLocked);
        settlementList.innerHTML = locked.length
          ? locked.map((e) => `
            <div style="margin-bottom:0.55rem;padding-bottom:0.5rem;border-bottom:1px solid rgba(148,163,184,0.14);">
              <div class="mono" style="font-size:0.78rem;color:#a7f3d0;"><strong>${esc(e.id)}</strong> · ${esc(e.settlement)}</div>
              <div style="display:flex;gap:0.3rem;margin-top:0.3rem;flex-wrap:wrap;">
                <button type="button" class="btn-mini" data-wb-settle="${esc(e.id)}" data-wb-val="Win (Sim)">Win</button>
                <button type="button" class="btn-mini" data-wb-settle="${esc(e.id)}" data-wb-val="Loss (Sim)">Loss</button>
                <button type="button" class="btn-mini" data-wb-settle="${esc(e.id)}" data-wb-val="Pending">Reset</button>
              </div>
            </div>
          `).join("")
          : `<div class="roi-sub">Lock a forecast first to attach a separate settlement record.</div>`;
      }

      root.querySelectorAll("[data-wb-lock]").forEach((btn) => btn.addEventListener("click", () => {
        const entry = data.entries.find((x) => x.id === btn.getAttribute("data-wb-lock"));
        if (entry) { entry.forecastLocked = true; data.activeStage = "forecast"; render(); }
      }));

      root.querySelectorAll("[data-wb-settle]").forEach((btn) => btn.addEventListener("click", () => {
        const entry = data.entries.find((x) => x.id === btn.getAttribute("data-wb-settle"));
        if (entry) { entry.settlement = btn.getAttribute("data-wb-val"); data.activeStage = "settlement"; render(); }
      }));
    }

    buttons.forEach((btn) => btn.addEventListener("click", () => { data.activeStage = btn.getAttribute("data-wb-stage"); render(); }));
    if (addBtn) addBtn.addEventListener("click", () => {
      const nextNum = 104 + data.entries.length;
      data.entries.push({
        id: `SYN-${nextNum}`,
        event: (eventInput.value || "").trim() || `Match ${String.fromCharCode(65 + (data.entries.length % 26))} (Synthetic)`,
        pick: (pickInput.value || "").trim() || "Sample Projection Entry",
        forecastLocked: false,
        settlement: "Pending"
      });
      if (eventInput) eventInput.value = "";
      if (pickInput) pickInput.value = "";
      data.activeStage = "intake";
      render();
    });
    if (resetBtn) resetBtn.addEventListener("click", () => { clearState(KEY); data = defaults(); render(); });

    render();
  }

  /* ------------------------------------------------------------------------
     6. Parking-Ticket Prototype — Editable Flow Audit Walkthrough
     ------------------------------------------------------------------------ */
  function initParking() {
    const root = document.querySelector("[data-parking-demo]");
    if (!root) return;

    const KEY = "lt_v2_parking";
    const STAGES = [
      { title: "Login", badge: "Auth Entry Audited", badgeClass: "badge-cyan", checks: ["Audited sign-in navigation targets and entry link continuity.", "Aligned mobile navigation drawer links so returning to login never hits a dead anchor.", "Standardized Bootstrap card, spacing, and button classes across auth views."] },
      { title: "Dashboard", badge: "Overview Standardized", badgeClass: "badge-violet", checks: ["Audited summary dashboard cards and section anchor links across viewport sizes.", "Verified consistent Bootstrap navbar collapse behavior on mobile viewports.", "Confirmed quick links route cleanly to ticket search and recent details."] },
      { title: "Ticket Search", badge: "Search Flow Checked", badgeClass: "badge-amber", checks: ["Audited ticket lookup path and fixed broken or inconsistent anchor links.", "Standardized Bootstrap input group and result card components for legibility.", "Validated mobile layout wrapping so search controls stay usable on narrow screens."] },
      { title: "Details", badge: "Details View Audited", badgeClass: "badge-sky", checks: ["Checked ticket detail links connecting search results to the payment step.", "Unified Bootstrap typography, badge, and spacing utilities for consistent hierarchy.", "Reviewed back-navigation links between details, search, and dashboard."] },
      { title: "Payment", badge: "Flow Validated With AI", badgeClass: "badge-emerald", checks: ["Audited the payment step end-to-end as the final stage of the user flow.", "Used AI assistance to debug flow glitches and validate anchor/link transitions.", "Maintained clear separation as a GitHub Classroom frontend prototype."] }
    ];

    const defaults = () => ({ step: 0, checked: {}, note: "" });
    let data = loadState(KEY, defaults);

    const buttons = Array.from(root.querySelectorAll("[data-pk-step]"));
    const titleEl = root.querySelector("[data-pk-title]");
    const badgeEl = root.querySelector("[data-pk-badge]");
    const listEl = root.querySelector("[data-pk-list]");
    const noteEl = root.querySelector("[data-pk-note]");
    const resetBtn = root.querySelector("[data-pk-reset]");

    function render() {
      saveState(KEY, data);
      const s = STAGES[data.step] || STAGES[0];
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === data.step)));
      titleEl.textContent = `Stage ${data.step + 1}: ${s.title}`;
      badgeEl.className = `badge ${s.badgeClass}`;
      badgeEl.textContent = s.badge;
      listEl.innerHTML = s.checks.map((item, i) => {
        const cid = `${data.step}-${i}`;
        const isChecked = data.checked[cid] !== undefined ? data.checked[cid] : true;
        return `
          <li>
            <label class="audit-check-item" style="width:100%;">
              <input type="checkbox" data-pk-chk="${cid}" ${isChecked ? "checked" : ""}>
              <span>${esc(item)}</span>
            </label>
          </li>
        `;
      }).join("");
      listEl.querySelectorAll("[data-pk-chk]").forEach((cb) => {
        cb.addEventListener("change", () => {
          data.checked[cb.getAttribute("data-pk-chk")] = cb.checked;
          saveState(KEY, data);
        });
      });
      if (noteEl && noteEl.value !== data.note) noteEl.value = data.note;
    }

    buttons.forEach((btn, idx) => btn.addEventListener("click", () => { data.step = idx; render(); }));
    if (noteEl) noteEl.addEventListener("input", () => { data.note = noteEl.value; saveState(KEY, data); });
    if (resetBtn) resetBtn.addEventListener("click", () => { clearState(KEY); data = defaults(); render(); });

    render();
  }

  /* ------------------------------------------------------------------------
     7. Patriot Gutter Solutions LLC — House & Gutter Color Visualizer
     ------------------------------------------------------------------------ */
  function initPatriot() {
    const root = document.querySelector("[data-patriot-demo]");
    if (!root) return;

    const KEY = "lt_v2_patriot";
    const SIDING = [
      { id: "slate", name: "Coastal Slate", hex: "#475569" },
      { id: "navy", name: "Harbor Navy", hex: "#1e3a5f" },
      { id: "sand", name: "Dune Linen", hex: "#cbbda2" },
      { id: "sage", name: "Marsh Sage", hex: "#5f7466" },
      { id: "white", name: "Crisp White", hex: "#e5e7eb" }
    ];
    const GUTTERS = [
      { id: "bronze", name: "Bronze", hex: "#6b4e37" },
      { id: "black", name: "Matte Black", hex: "#18181b" },
      { id: "white", name: "Bright White", hex: "#f8fafc" },
      { id: "copper", name: "Aged Copper", hex: "#b45309" },
      { id: "charcoal", name: "Storm Charcoal", hex: "#334155" }
    ];
    const SERVICES = {
      seamless: "Seamless aluminum gutter fabrication concept sized to fascia lines.",
      guards: "Leaf and pine-needle guard overlay concept for coastal tree coverage.",
      drainage: "Downspout routing and splash-block extension away from foundation beds.",
      tuneup: "Seasonal seam resealing, fastener tightening, and flow inspection."
    };

    const defaults = () => ({ siding: "navy", gutter: "white", trim: "#f1f5f9", service: "seamless" });
    let data = loadState(KEY, defaults);

    const sidingHost = root.querySelector("[data-pg-siding-swatches]");
    const gutterHost = root.querySelector("[data-pg-gutter-swatches]");
    const trimSelect = root.querySelector("[data-pg-trim]");
    const serviceBtns = Array.from(root.querySelectorAll("[data-pg-service]"));
    const serviceNote = root.querySelector("[data-pg-service-note]");
    const summaryEl = root.querySelector("[data-pg-summary]");
    const resetBtn = root.querySelector("[data-pg-reset]");

    sidingHost.innerHTML = SIDING.map((s) => `
      <button type="button" class="swatch-btn" data-pg-siding="${s.id}" aria-pressed="false">
        <span class="swatch-dot" style="background:${s.hex};"></span>${s.name}
      </button>
    `).join("");

    gutterHost.innerHTML = GUTTERS.map((g) => `
      <button type="button" class="swatch-btn" data-pg-gutter="${g.id}" aria-pressed="false">
        <span class="swatch-dot" style="background:${g.hex};"></span>${g.name}
      </button>
    `).join("");

    function render() {
      saveState(KEY, data);
      const sObj = SIDING.find((x) => x.id === data.siding) || SIDING[1];
      const gObj = GUTTERS.find((x) => x.id === data.gutter) || GUTTERS[2];

      root.querySelectorAll("[data-pg-wall]").forEach((el) => el.setAttribute("fill", sObj.hex));
      root.querySelectorAll("[data-pg-gutter-el]").forEach((el) => el.setAttribute("fill", gObj.hex));
      root.querySelectorAll("[data-pg-trim-el]").forEach((el) => el.setAttribute("stroke", data.trim));

      sidingHost.querySelectorAll("[data-pg-siding]").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-pg-siding") === sObj.id)));
      gutterHost.querySelectorAll("[data-pg-gutter]").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-pg-gutter") === gObj.id)));
      serviceBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-pg-service") === data.service)));
      if (trimSelect) trimSelect.value = data.trim;
      if (serviceNote) serviceNote.textContent = SERVICES[data.service] || SERVICES.seamless;
      if (summaryEl) summaryEl.textContent = `Previewing ${sObj.name} siding paired with ${gObj.name} gutters & downspouts (local synthetic visualizer).`;
    }

    sidingHost.querySelectorAll("[data-pg-siding]").forEach((b) => b.addEventListener("click", () => { data.siding = b.getAttribute("data-pg-siding"); render(); }));
    gutterHost.querySelectorAll("[data-pg-gutter]").forEach((b) => b.addEventListener("click", () => { data.gutter = b.getAttribute("data-pg-gutter"); render(); }));
    if (trimSelect) trimSelect.addEventListener("change", () => { data.trim = trimSelect.value; render(); });
    serviceBtns.forEach((b) => b.addEventListener("click", () => { data.service = b.getAttribute("data-pg-service"); render(); }));
    if (resetBtn) resetBtn.addEventListener("click", () => { clearState(KEY); data = defaults(); render(); });

    render();
  }

  /* ------------------------------------------------------------------------
     8. Seedful — Editable SwiftUI Plant-Care Companion Care Log
     ------------------------------------------------------------------------ */
  function initSeedful() {
    const root = document.querySelector("[data-seedful-demo]");
    if (!root) return;

    const KEY = "lt_v2_seedful";
    const STORIES = {
      monstera: { name: "Monstera Deliciosa (Sample)", light: "Bright indirect light", story: "Recently unfurled a fresh split leaf after a steady weekly check-in rhythm. Soil stays airy near the top two inches between waterings." },
      pothos: { name: "Golden Pothos (Sample)", light: "Low to medium indirect light", story: "Trailing vine bounced back quickly once soil drainage checks were logged consistently on Sunday mornings." },
      fern: { name: "Boston Fern (Sample)", light: "Filtered morning light", story: "Prefers lightly damp soil rather than full dry-down. Humidity reminder keeps frond tips crisp." }
    };
    const defaults = () => ({
      activePlant: "monstera",
      checkins: [
        { id: "c1", plant: "Monstera Deliciosa (Sample)", task: "Check top 2 in. soil moisture", due: "Today", done: false },
        { id: "c2", plant: "Boston Fern (Sample)", task: "Light mist & tray check", due: "Today", done: true },
        { id: "c3", plant: "Golden Pothos (Sample)", task: "Rotate pot 90° toward window", due: "In 2 days", done: false }
      ],
      logs: [
        { id: "l1", plant: "Monstera Deliciosa (Sample)", moisture: "Slightly damp", note: "Firm stems, new leaf node emerging." },
        { id: "l2", plant: "Golden Pothos (Sample)", moisture: "Dry top layer", note: "Log updated before next scheduled watering reminder." }
      ]
    });
    let data = loadState(KEY, defaults);

    const storyBtns = Array.from(root.querySelectorAll("[data-sf-story]"));
    const storyTitle = root.querySelector("[data-sf-story-title]");
    const storyLight = root.querySelector("[data-sf-story-light]");
    const storyBody = root.querySelector("[data-sf-story-body]");
    const checkinList = root.querySelector("[data-sf-checkins]");
    const logList = root.querySelector("[data-sf-logs]");
    const logPlant = root.querySelector("[data-sf-plant]");
    const logMoisture = root.querySelector("[data-sf-moisture]");
    const logNote = root.querySelector("[data-sf-note]");
    const addLogBtn = root.querySelector("[data-sf-add-log]");
    const resetBtn = root.querySelector("[data-sf-reset]");

    function render() {
      saveState(KEY, data);
      const st = STORIES[data.activePlant] || STORIES.monstera;
      storyBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-sf-story") === data.activePlant)));
      storyTitle.textContent = st.name;
      storyLight.textContent = st.light;
      storyBody.textContent = st.story;

      checkinList.innerHTML = data.checkins.map((c) => `
        <div class="entry-card ${c.done ? "is-done" : ""}">
          <div>
            <strong>${esc(c.task)}</strong>
            <div class="roi-sub">${esc(c.plant)} · Reminder: ${esc(c.due)}</div>
          </div>
          <button type="button" class="btn-mini" data-sf-toggle="${esc(c.id)}">${c.done ? "Completed ✓" : "Mark done"}</button>
        </div>
      `).join("");

      logList.innerHTML = data.logs.map((l) => `
        <div class="entry-card">
          <div>
            <strong>${esc(l.plant)}</strong> <span class="badge badge-emerald" style="margin-left:0.35rem;">${esc(l.moisture)}</span>
            <div class="roi-sub" style="margin-top:0.25rem;">${esc(l.note)}</div>
          </div>
          <button type="button" class="btn-mini" data-sf-del="${esc(l.id)}" aria-label="Remove soil log entry">Remove</button>
        </div>
      `).join("");

      checkinList.querySelectorAll("[data-sf-toggle]").forEach((btn) => btn.addEventListener("click", () => {
        const item = data.checkins.find((x) => x.id === btn.getAttribute("data-sf-toggle"));
        if (item) { item.done = !item.done; render(); }
      }));

      logList.querySelectorAll("[data-sf-del]").forEach((btn) => btn.addEventListener("click", () => {
        data.logs = data.logs.filter((x) => x.id !== btn.getAttribute("data-sf-del"));
        render();
      }));
    }

    storyBtns.forEach((btn) => btn.addEventListener("click", () => { data.activePlant = btn.getAttribute("data-sf-story"); render(); }));
    if (addLogBtn) addLogBtn.addEventListener("click", () => {
      data.logs.unshift({
        id: `l-${Date.now()}`,
        plant: logPlant.value,
        moisture: logMoisture.value,
        note: (logNote.value || "").trim() || "Quick soil check logged locally."
      });
      if (logNote) logNote.value = "";
      render();
    });
    if (resetBtn) resetBtn.addEventListener("click", () => { clearState(KEY); data = defaults(); render(); });

    render();
  }

  /* ------------------------------------------------------------------------
     9. PAX Construction — Contractor Service & Project Chooser
     ------------------------------------------------------------------------ */
  function initPax() {
    const root = document.querySelector("[data-pax-demo]");
    if (!root) return;

    const KEY = "lt_v2_pax";
    const SERVICES = {
      exterior: {
        title: "Exterior & Roofing Concept",
        img: "../assets/pax-exterior.svg",
        alt: "Original architectural illustration of an exterior siding and roofing concept",
        summary: "Weather envelope planning covering siding, fascia trim, roofing lines, and window flashing coordination.",
        items: ["Confirm exterior elevation measurements", "Align roof drip edge and flashing transitions", "Review siding and window trim finish samples"]
      },
      framing: {
        title: "Deck & Framing Concept",
        img: "../assets/pax-framing.svg",
        alt: "Original blueprint illustration of modular timber framing and roof trusses",
        summary: "Modular layout concept covering footings, framing bays, diagonal bracing, and truss sequencing.",
        items: ["Verify bay spacing and load-bearing wall lines", "Sequence footing inspection before framing", "Map stair, ledger, and railing attachment details"]
      },
      renovation: {
        title: "Interior Remodel Concept",
        img: "../assets/pax-renovation.svg",
        alt: "Original illustration of a modern kitchen and bath interior renovation",
        summary: "Interior layout coordination covering cabinetry, lighting drops, countertop surfaces, and flooring transitions.",
        items: ["Confirm cabinet clearances and appliance rough-ins", "Coordinate lighting circuits before drywall close-in", "Lock tile, countertop, and hardware schedule"]
      }
    };

    const defaults = () => ({ service: "exterior", checked: {}, note: "" });
    let data = loadState(KEY, defaults);

    const btns = Array.from(root.querySelectorAll("[data-pax-service]"));
    const imgEl = root.querySelector("[data-pax-img]");
    const titleEl = root.querySelector("[data-pax-title]");
    const sumEl = root.querySelector("[data-pax-summary]");
    const listEl = root.querySelector("[data-pax-list]");
    const noteEl = root.querySelector("[data-pax-note]");
    const resetBtn = root.querySelector("[data-pax-reset]");

    function render() {
      saveState(KEY, data);
      const s = SERVICES[data.service] || SERVICES.exterior;
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-pax-service") === data.service)));
      if (imgEl) { imgEl.src = s.img; imgEl.alt = s.alt; }
      titleEl.textContent = s.title;
      sumEl.textContent = s.summary;
      listEl.innerHTML = s.items.map((item, idx) => {
        const cid = `${data.service}-${idx}`;
        const on = Boolean(data.checked[cid]);
        return `
          <li>
            <label class="audit-check-item" style="width:100%;">
              <input type="checkbox" data-pax-chk="${cid}" ${on ? "checked" : ""}>
              <span>${esc(item)}</span>
            </label>
          </li>
        `;
      }).join("");
      listEl.querySelectorAll("[data-pax-chk]").forEach((cb) => cb.addEventListener("change", () => {
        data.checked[cb.getAttribute("data-pax-chk")] = cb.checked;
        saveState(KEY, data);
      }));
      if (noteEl && noteEl.value !== data.note) noteEl.value = data.note;
    }

    btns.forEach((b) => b.addEventListener("click", () => { data.service = b.getAttribute("data-pax-service"); render(); }));
    if (noteEl) noteEl.addEventListener("input", () => { data.note = noteEl.value; saveState(KEY, data); });
    if (resetBtn) resetBtn.addEventListener("click", () => { clearState(KEY); data = defaults(); render(); });

    render();
  }

  initLockLab();
  initThoth();
  initPaqMap();
  initBugBite();
  initDiscordWorkflow();
  initParking();
  initPatriot();
  initSeedful();
  initPax();
})();
