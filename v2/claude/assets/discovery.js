/* ==========================================================================
   Logan Tucker Portfolio — Hiring-Need Discovery Guide
   Standalone, self-mounting, zero dependencies, zero external calls.
   Scoped under .ltd-discovery so it cannot leak into or collide with the
   rest of the site's styles. Safe to no-op if the expected home-page
   landmarks aren't present (e.g. if ever loaded on a project page).
   ========================================================================== */

(() => {
  "use strict";

  const MOUNT_FLAG = "data-ltd-discovery-mounted";

  /* Facts below are drawn only from content already published on the home
     page (project titles, hrefs, summaries, and tags). Nothing here adds
     a new claim about Logan or any project's status. */
  const PROJECTS = {
    patriot:{title:"Patriot Gutter Solutions",href:"projects/patriot-gutter.html",summary:"A service website with an interactive finish preview.",tags:["Web design","Color visualizer"]},
    pax:{title:"PAX Construction",href:"projects/pax-construction.html",summary:"A contractor website concept for exploring residential projects.",tags:["Project gallery","Web design"]},
    seed:{title:"Seedful",href:"projects/seedful.html",summary:"A plant care app with a sample care workflow.",tags:["iOS","Plant care"]},
    locklab: {
      title: "LockLab",
      href: "projects/locklab.html",
      summary: "iOS sports analytics app with player-prop comparison and sorting.",
      tags: ["Prop comparison", "Sorting", "Regression checks", "Source coverage"]
    },
    thoth: {
      title: "THOTH iOS",
      href: "projects/thoth-ios.html",
      summary: "Two-phone pairing flow verified in simulation.",
      tags: ["Two-phone pairing", "Simulation verified", "State flow"]
    },
    paqmap: {
      title: "PaqMap",
      href: "projects/paqmap.html",
      summary: "Separate phone navigation project with CarPlay work.",
      tags: ["Phone navigation", "CarPlay work", "Separate project"]
    },
    bugbite: {
      title: "BugBite",
      href: "projects/bugbite.html",
      summary: "iOS project with internal beta and microphone QA work.",
      tags: ["Internal beta", "Microphone QA", "Device QA ongoing"]
    },
    wokbeta: {
      title: "WokBeta",
      href: "projects/wokbeta.html",
      summary: "Discord workflow for sports picks with structured intake and tracking.",
      tags: ["Discord workflow", "Intake & tracking", "Forecast ≠ Settlement"]
    },
    dvh: {
      title: "Synthetic DVH Explorer",
      href: "projects/dvh-dashboard.html",
      summary: "Interactive dose-volume histogram demo with Gy units and region compare.",
      tags: ["Cumulative DVH", "Dose (Gy)", "Region compare", "Synthetic data"]
    },
    parking: {
      title: "Parking-Ticket Prototype",
      href: "projects/parking-ticket-prototype.html",
      summary: "Public Bootstrap prototype with mobile nav and a login-to-payment flow audit.",
      tags: ["Mobile navigation", "Flow audit", "Anchor link fixes", "Bootstrap standardization", "AI-assisted debugging"]
    }
  };

  const PROJECT_ORDER = ["locklab", "thoth", "paqmap", "bugbite", "wokbeta", "dvh", "parking","patriot","pax","seed"];

  const NEEDS = [
    { id: "ios", label: "Native iOS apps", matches: ["locklab", "thoth", "paqmap", "bugbite","seed"] },
    { id: "qa", label: "Regression & QA discipline", matches: ["locklab", "bugbite", "parking"] },
    { id: "dataviz", label: "Data visualization", matches: ["dvh"] },
    { id: "workflow", label: "Internal workflow tooling", matches: ["wokbeta"] },
    { id: "frontend", label: "Websites & frontend", matches: ["parking","patriot","pax"] },
    { id: "nav", label: "Navigation / map UI", matches: ["paqmap"] },
    { id: "realtime", label: "Device-to-device sync", matches: ["thoth"] },
    { id: "aidebug", label: "AI-assisted debugging", matches: ["parking","patriot","pax"] }
  ];

  const STYLE = `
    .ltd-discovery {
      padding: 56px 0 8px;
    }
    .ltd-discovery__panel {
      background: var(--bg-card, #101729);
      border: 1px solid var(--border-subtle, rgba(148,163,184,0.16));
      border-radius: var(--radius-lg, 22px);
      padding: 28px 28px 26px;
    }
    .ltd-discovery__eyebrow {
      display: inline-block;
      font-family: var(--font-mono, ui-monospace, monospace);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #67e8f9;
      margin: 0 0 8px;
    }
    .ltd-discovery__title {
      font-size: clamp(1.1rem, 1.6vw, 1.4rem);
      font-weight: 700;
      color: var(--text-primary, #f4f7ff);
      margin: 0 0 6px;
      line-height: 1.3;
    }
    .ltd-discovery__subtitle {
      font-size: 0.92rem;
      color: var(--text-muted, #93a6c9);
      margin: 0 0 18px;
      max-width: 62ch;
      line-height: 1.55;
    }
    .ltd-discovery__chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 0 0 6px;
    }
    .ltd-discovery__chip {
      font-family: var(--font-sans, inherit);
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--text-secondary, #c0cde6);
      background: var(--bg-elevated, #121a2e);
      border: 1px solid var(--border-strong, rgba(148,163,184,0.3));
      border-radius: var(--radius-pill, 999px);
      padding: 9px 16px;
      min-height: 40px;
      cursor: pointer;
      transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
    }
    .ltd-discovery__chip:hover {
      border-color: #67e8f9;
      color: var(--text-primary, #f4f7ff);
    }
    .ltd-discovery__chip:focus-visible {
      outline: 2px solid #67e8f9;
      outline-offset: 2px;
    }
    .ltd-discovery__chip[aria-pressed="true"] {
      background: rgba(34, 211, 238, 0.16);
      border-color: #67e8f9;
      color: #e0fbff;
    }
    .ltd-discovery__footer-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin: 14px 0 0;
    }
    .ltd-discovery__count {
      font-family: var(--font-mono, ui-monospace, monospace);
      font-size: 0.78rem;
      color: var(--text-muted, #93a6c9);
    }
    .ltd-discovery__clear {
      font-family: var(--font-sans, inherit);
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-muted, #93a6c9);
      background: transparent;
      border: 1px solid var(--border-subtle, rgba(148,163,184,0.16));
      border-radius: var(--radius-pill, 999px);
      padding: 7px 14px;
      min-height: 36px;
      cursor: pointer;
      transition: color 0.15s ease, border-color 0.15s ease;
    }
    .ltd-discovery__clear:hover,
    .ltd-discovery__clear:focus-visible {
      color: var(--text-primary, #f4f7ff);
      border-color: var(--border-strong, rgba(148,163,184,0.3));
      outline: none;
    }
    .ltd-discovery__clear:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .ltd-discovery__results {
      margin: 18px 0 0;
      display: grid;
      gap: 10px;
    }
    .ltd-discovery__hint {
      font-size: 0.86rem;
      color: var(--text-muted, #93a6c9);
      padding: 2px 0 0;
    }
    .ltd-discovery__row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      background: var(--bg-elevated, #121a2e);
      border: 1px solid var(--border-subtle, rgba(148,163,184,0.16));
      border-radius: var(--radius-md, 16px);
      padding: 14px 16px;
    }
    .ltd-discovery__row-main {
      flex: 1 1 260px;
      min-width: 0;
    }
    .ltd-discovery__row-head {
      display: flex;
      align-items: baseline;
      gap: 8px;
      flex-wrap: wrap;
    }
    .ltd-discovery__rank {
      font-family: var(--font-mono, ui-monospace, monospace);
      font-size: 0.72rem;
      font-weight: 700;
      color: #67e8f9;
      flex: 0 0 auto;
    }
    .ltd-discovery__row-title {
      font-size: 0.98rem;
      font-weight: 700;
      color: var(--text-primary, #f4f7ff);
    }
    .ltd-discovery__row-summary {
      font-size: 0.85rem;
      color: var(--text-secondary, #c0cde6);
      margin: 4px 0 8px;
      line-height: 1.5;
    }
    .ltd-discovery__row-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .ltd-discovery__row-tag {
      font-family: var(--font-mono, ui-monospace, monospace);
      font-size: 0.68rem;
      color: var(--text-muted, #93a6c9);
      background: rgba(148, 163, 184, 0.08);
      border: 1px solid var(--border-subtle, rgba(148,163,184,0.16));
      border-radius: var(--radius-pill, 999px);
      padding: 3px 9px;
    }
    .ltd-discovery__row-link {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.85rem;
      font-weight: 700;
      color: #67e8f9;
      text-decoration: none;
      white-space: nowrap;
      padding: 8px 4px;
      border-radius: var(--radius-sm, 10px);
    }
    .ltd-discovery__row-link:hover,
    .ltd-discovery__row-link:focus-visible {
      text-decoration: underline;
      outline: none;
    }
    @media (max-width: 640px) {
      .ltd-discovery__panel {
        padding: 22px 18px 20px;
      }
      .ltd-discovery__row {
        flex-direction: column;
      }
      .ltd-discovery__row-link {
        align-self: flex-start;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .ltd-discovery__chip,
      .ltd-discovery__clear,
      .ltd-discovery__row-link {
        transition: none;
      }
    }
  `;

  function injectStyle() {
    if (document.getElementById("ltd-discovery-style")) return;
    const style = document.createElement("style");
    style.id = "ltd-discovery-style";
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  function buildSection() {
    const section = document.createElement("section");
    section.className = "section ltd-discovery";
    section.setAttribute("aria-labelledby", "ltd-discovery-heading");

    const container = document.createElement("div");
    container.className = "container";

    const panel = document.createElement("div");
    panel.className = "ltd-discovery__panel";

    const eyebrow = document.createElement("span");
    eyebrow.className = "ltd-discovery__eyebrow";
    eyebrow.textContent = "Quick Project Finder";

    const title = document.createElement("h2");
    title.className = "ltd-discovery__title";
    title.id = "ltd-discovery-heading";
    title.textContent = "Hiring for something specific? Match it to a demo.";

    const subtitle = document.createElement("p");
    subtitle.className = "ltd-discovery__subtitle";
    subtitle.textContent =
      "Pick one or more needs below. Results are ranked using only the tags already shown on the project cards on this page — nothing new is claimed here.";

    const chips = document.createElement("div");
    chips.className = "ltd-discovery__chips";
    chips.setAttribute("role", "group");
    chips.setAttribute("aria-label", "Hiring needs");

    const selected = new Set();
    const chipButtons = [];

    NEEDS.forEach((need) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "ltd-discovery__chip";
      chip.textContent = need.label;
      chip.setAttribute("aria-pressed", "false");
      chip.dataset.needId = need.id;
      chip.addEventListener("click", () => {
        const isOn = chip.getAttribute("aria-pressed") === "true";
        chip.setAttribute("aria-pressed", String(!isOn));
        if (isOn) {
          selected.delete(need.id);
        } else {
          selected.add(need.id);
        }
        render();
      });
      chipButtons.push(chip);
      chips.appendChild(chip);
    });

    chips.addEventListener("keydown", (event) => {
      const idx = chipButtons.indexOf(document.activeElement);
      if (idx === -1) return;
      let next = idx;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        next = (idx + 1) % chipButtons.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        next = (idx - 1 + chipButtons.length) % chipButtons.length;
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = chipButtons.length - 1;
      } else {
        return;
      }
      event.preventDefault();
      chipButtons[next].focus();
    });

    const footerRow = document.createElement("div");
    footerRow.className = "ltd-discovery__footer-row";

    const count = document.createElement("span");
    count.className = "ltd-discovery__count";

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "ltd-discovery__clear";
    clearBtn.textContent = "Clear selection";
    clearBtn.disabled = true;
    clearBtn.addEventListener("click", () => {
      selected.clear();
      chipButtons.forEach((chip) => chip.setAttribute("aria-pressed", "false"));
      render();
      chipButtons[0] && chipButtons[0].focus();
    });

    footerRow.appendChild(count);
    footerRow.appendChild(clearBtn);

    const results = document.createElement("div");
    results.className = "ltd-discovery__results";
    results.setAttribute("aria-live", "polite");

    function render() {
      clearBtn.disabled = selected.size === 0;

      if (selected.size === 0) {
        count.textContent = "No needs selected";
        results.innerHTML = "";
        const hint = document.createElement("p");
        hint.className = "ltd-discovery__hint";
        hint.textContent = "Select a need above to see the best-matching project demos.";
        results.appendChild(hint);
        return;
      }

      const scores = new Map();
      NEEDS.forEach((need) => {
        if (!selected.has(need.id)) return;
        need.matches.forEach((projectId) => {
          scores.set(projectId, (scores.get(projectId) || 0) + 1);
        });
      });

      const ranked = PROJECT_ORDER
        .filter((id) => scores.has(id))
        .sort((a, b) => scores.get(b) - scores.get(a));

      count.textContent = `${ranked.length} matching demo${ranked.length === 1 ? "" : "s"}`;
      results.innerHTML = "";

      if (ranked.length === 0) {
        const hint = document.createElement("p");
        hint.className = "ltd-discovery__hint";
        hint.textContent = "No matches yet — try a different combination.";
        results.appendChild(hint);
        return;
      }

      ranked.forEach((id, index) => {
        const project = PROJECTS[id];
        const row = document.createElement("div");
        row.className = "ltd-discovery__row";

        const main = document.createElement("div");
        main.className = "ltd-discovery__row-main";

        const head = document.createElement("div");
        head.className = "ltd-discovery__row-head";

        const rank = document.createElement("span");
        rank.className = "ltd-discovery__rank";
        rank.textContent = `#${index + 1}`;

        const rowTitle = document.createElement("span");
        rowTitle.className = "ltd-discovery__row-title";
        rowTitle.textContent = project.title;

        head.appendChild(rank);
        head.appendChild(rowTitle);

        const summary = document.createElement("p");
        summary.className = "ltd-discovery__row-summary";
        summary.textContent = project.summary;

        const tagRow = document.createElement("div");
        tagRow.className = "ltd-discovery__row-tags";
        project.tags.forEach((tag) => {
          const tagEl = document.createElement("span");
          tagEl.className = "ltd-discovery__row-tag";
          tagEl.textContent = tag;
          tagRow.appendChild(tagEl);
        });

        main.appendChild(head);
        main.appendChild(summary);
        main.appendChild(tagRow);

        const link = document.createElement("a");
        link.className = "ltd-discovery__row-link";
        link.href = project.href;
        link.innerHTML =
          `Open case page <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">` +
          `<path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

        row.appendChild(main);
        row.appendChild(link);
        results.appendChild(row);
      });
    }

    panel.appendChild(eyebrow);
    panel.appendChild(title);
    panel.appendChild(subtitle);
    panel.appendChild(chips);
    panel.appendChild(footerRow);
    panel.appendChild(results);
    container.appendChild(panel);
    section.appendChild(container);

    render();
    return section;
  }

  function mount() {
    if (document.documentElement.getAttribute(MOUNT_FLAG) === "true") return;

    const main = document.getElementById("main-content");
    const projectsSection = document.getElementById("projects");
    if (!main || !projectsSection || !projectsSection.parentNode) return;

    injectStyle();
    const section = buildSection();
    projectsSection.parentNode.insertBefore(section, projectsSection);
    document.documentElement.setAttribute(MOUNT_FLAG, "true");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
