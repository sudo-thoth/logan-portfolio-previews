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

    const ROWS = [
      { id: "p1", name: "Sample Player A", team: "North (Synthetic)", stat: "Points", line: 22.5, proj: 25.1, sources: 4, coverage: "Full" },
      { id: "p2", name: "Sample Player B", team: "Metro (Synthetic)", stat: "Points", line: 18.5, proj: 17.8, sources: 3, coverage: "Partial" },
      { id: "p3", name: "Sample Player C", team: "Coast (Synthetic)", stat: "Assists", line: 6.5, proj: 7.4, sources: 4, coverage: "Full" },
      { id: "p4", name: "Sample Player D", team: "Valley (Synthetic)", stat: "Rebounds", line: 9.5, proj: 10.6, sources: 4, coverage: "Full" },
      { id: "p5", name: "Sample Player E", team: "Peak (Synthetic)", stat: "Assists", line: 5.5, proj: 5.1, sources: 2, coverage: "Limited" },
      { id: "p6", name: "Sample Player F", team: "Harbor (Synthetic)", stat: "Rebounds", line: 7.5, proj: 8.2, sources: 3, coverage: "Partial" }
    ];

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
              <td class="mono">${r.line.toFixed(1)}</td>
              <td class="mono"><strong>${r.proj.toFixed(1)}</strong></td>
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

      status.textContent = `Showing ${filtered.length} synthetic sample rows · sorted by ${state.sortKey} (${state.sortDir})`;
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

    function select(index) {
      const s = STEPS[index];
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
      phoneAEl.textContent = s.phoneA;
      phoneBEl.textContent = s.phoneB;
      badgeEl.textContent = s.badge;
      detailEl.textContent = s.detail;
    }

    buttons.forEach((btn, idx) => btn.addEventListener("click", () => select(idx)));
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

    function select(mode) {
      const m = MODES[mode];
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-pm-mode") === mode)));
      titleEl.textContent = m.title;
      cueEl.textContent = m.cue;
      layoutEl.textContent = m.layout;
      tagEl.textContent = m.surfaceTag;
    }

    buttons.forEach((btn) => btn.addEventListener("click", () => select(btn.getAttribute("data-pm-mode"))));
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

    function select(key) {
      const s = STATES[key];
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-bb-state") === key)));
      labelEl.className = `badge ${s.badgeClass}`;
      labelEl.textContent = s.label;
      meterEl.textContent = s.meter;
      fillEl.style.width = `${s.percent}%`;
      noteEl.textContent = s.note;
    }

    buttons.forEach((btn) => btn.addEventListener("click", () => select(btn.getAttribute("data-bb-state"))));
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

    function select(key) {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-wb-stage") === key)));
      lanes.forEach((lane) => lane.classList.toggle("is-active", lane.getAttribute("data-wb-lane") === key));
      summaryEl.textContent = STAGES[key].summary;
    }

    buttons.forEach((btn) => btn.addEventListener("click", () => select(btn.getAttribute("data-wb-stage"))));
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
    select(0);
  }

  initLockLab();
  initThoth();
  initPaqMap();
  initBugBite();
  initWokBeta();
  initParking();
})();
