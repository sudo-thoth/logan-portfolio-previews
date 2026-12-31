(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Motion toggle — respects prefers-reduced-motion, and lets the      */
  /* visitor override it manually (persisted in localStorage).          */
  /* ------------------------------------------------------------------ */
  var STORAGE_KEY = "lt-portfolio-motion";
  var root = document.documentElement;
  var mql = window.matchMedia("(prefers-reduced-motion: reduce)");

  function systemPrefersReduced() {
    return mql.matches;
  }

  function getStoredPreference() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function setStoredPreference(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch (e) {
      /* storage unavailable — ignore, toggle still works for this load */
    }
  }

  function applyMotionState(motionOn) {
    root.classList.toggle("motion-on", motionOn);
    root.classList.toggle("motion-off", !motionOn);
    var toggle = document.querySelector("[data-motion-toggle]");
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(motionOn));
      var label = toggle.querySelector(".label");
      if (label) label.textContent = motionOn ? "Motion on" : "Motion off";
    }
  }

  function initMotionToggle() {
    var stored = getStoredPreference();
    var motionOn = stored !== null ? stored === "on" : !systemPrefersReduced();
    applyMotionState(motionOn);

    var toggle = document.querySelector("[data-motion-toggle]");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var next = root.classList.contains("motion-on") ? false : true;
        applyMotionState(next);
        setStoredPreference(next ? "on" : "off");
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Mobile nav                                                          */
  /* ------------------------------------------------------------------ */
  function initMobileNav() {
    var btn = document.querySelector("[data-nav-toggle]");
    var panel = document.querySelector("[data-mobile-nav]");
    if (!btn || !panel) return;
    btn.addEventListener("click", function () {
      var open = panel.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    panel.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        panel.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Interactive demo: sortable synthetic player-prop comparison table  */
  /* All data below is invented for demonstration only.                 */
  /* ------------------------------------------------------------------ */
  var PROP_DATA = [
    { player: "Player A7", prop: "Points O/U", line: 24.5, projection: 27.1, edge: 2.6, sources: 4 },
    { player: "Player B3", prop: "Rebounds O/U", line: 8.5, projection: 7.3, edge: -1.2, sources: 3 },
    { player: "Player C9", prop: "Assists O/U", line: 6.5, projection: 6.9, edge: 0.4, sources: 5 },
    { player: "Player D2", prop: "Points O/U", line: 19.5, projection: 18.1, edge: -1.4, sources: 4 },
    { player: "Player E5", prop: "3PM O/U", line: 3.5, projection: 4.4, edge: 0.9, sources: 3 },
    { player: "Player F1", prop: "Rebounds O/U", line: 10.5, projection: 12.0, edge: 1.5, sources: 6 },
    { player: "Player G8", prop: "Assists O/U", line: 5.5, projection: 4.6, edge: -0.9, sources: 2 },
    { player: "Player H4", prop: "Points O/U", line: 22.0, projection: 23.8, edge: 1.8, sources: 5 }
  ];

  function formatNum(n) {
    return (n > 0 ? "+" : "") + n.toFixed(1);
  }

  function renderPropTable() {
    var table = document.querySelector("[data-prop-table]");
    if (!table) return;
    var tbody = table.querySelector("tbody");
    var headers = table.querySelectorAll("thead th[data-key]");
    var state = { key: "edge", dir: "desc" };

    function sortedRows() {
      var rows = PROP_DATA.slice();
      rows.sort(function (a, b) {
        var va = a[state.key];
        var vb = b[state.key];
        if (typeof va === "string") {
          return state.dir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
        }
        return state.dir === "asc" ? va - vb : vb - va;
      });
      return rows;
    }

    function render() {
      var rows = sortedRows();
      tbody.innerHTML = "";
      rows.forEach(function (row) {
        var tr = document.createElement("tr");
        var edgeClass = row.edge > 0 ? "edge-pos" : row.edge < 0 ? "edge-neg" : "";
        tr.innerHTML =
          "<td>" + row.player + "</td>" +
          "<td>" + row.prop + "</td>" +
          "<td class=\"num\">" + row.line.toFixed(1) + "</td>" +
          "<td class=\"num\">" + row.projection.toFixed(1) + "</td>" +
          "<td class=\"num " + edgeClass + "\">" + formatNum(row.edge) + "</td>" +
          "<td class=\"num\">" + row.sources + "</td>";
        tbody.appendChild(tr);
      });

      headers.forEach(function (th) {
        var key = th.getAttribute("data-key");
        if (key === state.key) {
          th.setAttribute("aria-sort", state.dir === "asc" ? "ascending" : "descending");
          var arrow = th.querySelector(".arrow");
          if (arrow) arrow.textContent = state.dir === "asc" ? "↑" : "↓";
        } else {
          th.removeAttribute("aria-sort");
          var a2 = th.querySelector(".arrow");
          if (a2) a2.textContent = "↕";
        }
      });
    }

    headers.forEach(function (th) {
      th.addEventListener("click", function () {
        var key = th.getAttribute("data-key");
        if (state.key === key) {
          state.dir = state.dir === "asc" ? "desc" : "asc";
        } else {
          state.key = key;
          state.dir = "desc";
        }
        render();
      });
    });

    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMotionToggle();
    initMobileNav();
    renderPropTable();
  });
})();
