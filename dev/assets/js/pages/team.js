import { AGENT_API_CATALOG } from "../core/agent-api-catalog.js";
import { decisionShares } from "./team-models.js";

function escapeAttribute(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderTeamOrgBoard(simulation, { copy, models: architectures }, teamOrgIcon) {
  const options = AGENT_API_CATALOG.map(group => {
    const provider = group.provider === "Unassigned" ? copy.empty : group.provider;
    const models = [...group.models].sort((a, b) => b.releasedAt.localeCompare(a.releasedAt));
    return `<optgroup label="${escapeAttribute(provider)}">${models.map(model => {
      const label = model.name === "Unassigned" ? copy.empty : model.shortName || model.name;
      return `<option value="${escapeAttribute(model.name)}">${label}</option>`;
    }).join("")}</optgroup>`;
  }).join("");

  const renderAgentSelect = post => `
    <label class="team-org-agent">
      <select aria-label="${escapeAttribute(post.role + " · " + copy.model)}" data-model="${post.agent}">${options}</select>
    </label>`;
  const renderDutyTags = duties => `
    <div class="team-org-duty-tags" aria-label="${copy.duties}">${duties.map(tag => `<span>${tag}</span>`).join("")}</div>`;
  const renderAgentFooter = () => `
    <div class="team-org-card-footer">
      <span class="team-org-status"></span>
      <span class="team-org-power"><b></b> ${copy.weight}</span>
    </div>`;
  const metricsFor = model => [
    { label: copy.active, value: 0, icon: "users", tone: "indigo" },
    { label: copy.tokens, value: model.metrics[0], icon: "token", tone: "green" },
    { label: copy.steps, value: model.metrics[1], icon: "link", tone: "blue" },
    { label: copy.feedback, value: model.metrics[2], icon: "bolt", tone: "violet" },
    { label: copy.time, value: model.metrics[3], icon: "clock", tone: "orange" }
  ];

  const postMarkup = (post) => `
    <article id="${post.id}" data-weight="${post.weight}" class="team-org-post${post.wide ? " team-org-post--wide" : ""}${post.governs ? ` team-org-post--governs team-org-post--governs-${post.governs}` : ""}"${post.governs ? ` data-governs="${post.governs}"` : ""}>
      <div class="team-org-post__header">
        <div class="team-org-post__title">
          <span class="team-org-post__avatar">${teamOrgIcon("person")}</span>
          <strong>${post.role}</strong>
        </div>
        ${renderAgentSelect(post)}
      </div>
      ${renderDutyTags(post.duties)}
      ${renderAgentFooter()}
      ${post.governs ? '<span class="team-org-post__jurisdiction-node" aria-hidden="true"></span>' : ""}
    </article>
  `;

  const metricMarkup = (metrics) => `
    <p class="simulation-note">${simulation}</p>
    <div class="team-org-metrics" aria-label="${copy.metrics}">
      ${metrics
        .map(
          (item) => `
            <article class="team-org-metric team-org-tone--${item.tone}">
              <div class="team-org-metric__icon">${teamOrgIcon(item.icon)}</div>
              <div>
                <p>${item.label}</p>
                <strong>${item.value}</strong>
              </div>
            </article>
          `
        )
        .join("")}
    </div>
  `;

  const summaryMarkup = (architecture) => `
    <div class="team-org-architecture-summary" style="--summary-accent: ${architecture.accent}">
      <div class="team-org-architecture-summary__visual" aria-hidden="true">
        <img src="${architecture.logo}" alt="" loading="lazy" />
      </div>
      <div class="team-org-architecture-summary__meta">
        <strong>${architecture.subtitle}</strong>
        <small>${architecture.summaryEra}</small>
        <span>“${architecture.summaryDoctrine}”</span>
      </div>
      <div class="team-org-architecture-summary__body">
        <p>${architecture.summaryBody}</p>
      </div>
    </div>
  `;

  const renderChinaPanel = (architecture, isActive) => `
    <section id="team-org-panel-${architecture.key}" role="tabpanel" aria-labelledby="team-tab-${architecture.key}" class="team-org-panel${isActive ? " is-active" : ""}" data-team-org-panel="${architecture.key}"${isActive ? "" : " hidden"}>
      ${summaryMarkup(architecture)}
      ${metricMarkup(metricsFor(architecture))}
      <div class="team-org-provinces">
        ${architecture.stages
          .map(
            (province, index) => `
              <section class="team-org-province team-org-tone--${province.tone}">
                <header class="team-org-province__header">
                  <span>${province.index}</span>
                  <h3>${province.title}<small>${province.subtitle}</small></h3>
                </header>
                <div class="team-org-province__posts">
                  ${province.posts.map(postMarkup).join("")}
                </div>
              </section>
              ${index < architecture.stages.length - 1 ? '<div class="team-org-flow-arrow" aria-hidden="true">→</div>' : ""}
            `
          )
          .join("")}
      </div>

      <div class="team-org-jurisdiction" aria-label="${copy.execute}">
        <svg class="team-org-jurisdiction__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs>
            <marker id="team-org-arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto" markerUnits="strokeWidth">
              <path d="M1 1 L7 4 L1 7 Z" fill="rgba(100, 70, 240, 0.78)" />
            </marker>
          </defs>
          <path class="team-org-jurisdiction__route" data-route="left" d="M73 0 V18 H25 V34" />
          <path class="team-org-jurisdiction__route" data-route="right" d="M88 0 V18 H75 V34" />
          <path class="team-org-jurisdiction__bus" data-bus="left" d="M8 50 H42" />
          <path class="team-org-jurisdiction__bus" data-bus="right" d="M58 50 H92" />
          <path class="team-org-jurisdiction__drop" data-drop="left" marker-end="url(#team-org-arrow)" d="M8 50 V88" />
          <path class="team-org-jurisdiction__drop" data-drop="left" marker-end="url(#team-org-arrow)" d="M25 50 V88" />
          <path class="team-org-jurisdiction__drop" data-drop="left" marker-end="url(#team-org-arrow)" d="M42 50 V88" />
          <path class="team-org-jurisdiction__drop" data-drop="right" marker-end="url(#team-org-arrow)" d="M58 50 V88" />
          <path class="team-org-jurisdiction__drop" data-drop="right" marker-end="url(#team-org-arrow)" d="M75 50 V88" />
          <path class="team-org-jurisdiction__drop" data-drop="right" marker-end="url(#team-org-arrow)" d="M92 50 V88" />
        </svg>
        <div class="team-org-jurisdiction__label team-org-jurisdiction__label--left">${copy.left}</div>
        <div class="team-org-jurisdiction__label team-org-jurisdiction__label--right">${copy.right}</div>
      </div>

      <div class="team-org-ministry-groups">
        ${architecture.ministryGroups
          .map(
            (group) => `
              <section class="team-org-ministry-group team-org-ministry-group--${group.key}" data-ministry-group="${group.key}" aria-label="${group.label}">
                <div class="team-org-ministries">
                  ${group.items
                    .map(
                      (ministry, ministryIndex) => `
                        <article id="${ministry.id}" data-weight="${ministry.weight}" class="team-org-ministry team-org-tone--${ministry.tone}" data-ministry-index="${ministryIndex}">
                          <header class="team-org-ministry__header">
                            <div class="team-org-post__title">
                              <span class="team-org-ministry__icon">${teamOrgIcon(ministry.icon)}</span>
                              <strong>${ministry.role}</strong>
                            </div>
                            ${renderAgentSelect(ministry)}
                          </header>
                          ${renderDutyTags(ministry.duties)}
                          ${renderAgentFooter()}
                        </article>
                      `
                    )
                    .join("")}
                </div>
              </section>
            `
          )
          .join("")}
      </div>
    </section>
  `;

  const renderRomePanel = (architecture, isActive) => {
    const consuls = architecture.stages[0];
    const senate = architecture.stages[1];
    const magistrates = architecture.stages[2];
    const [tribune, ...reservePosts] = magistrates.posts;

    return `
      <section id="team-org-panel-${architecture.key}" role="tabpanel" aria-labelledby="team-tab-${architecture.key}" class="team-org-panel${isActive ? " is-active" : ""}" data-team-org-panel="${architecture.key}"${isActive ? "" : " hidden"}>
        ${summaryMarkup(architecture)}
        ${metricMarkup(metricsFor(architecture))}
        <div class="team-org-rome">
          <div class="team-org-rome-primary">
            <section class="team-org-rome-block team-org-tone--blue">
              <header class="team-org-province__header">
                <span>${consuls.index}</span>
                <h3>${consuls.title}<small>${consuls.subtitle}</small></h3>
              </header>
              <div class="team-org-rome-consuls">
                ${consuls.posts.map(postMarkup).join("")}
              </div>
            </section>

            <div class="team-org-rome-flow" aria-hidden="true">→</div>

            <section class="team-org-rome-block team-org-tone--amber">
              <header class="team-org-province__header">
                <span>${senate.index}</span>
                <h3>${senate.title}<small>${senate.subtitle}</small></h3>
              </header>
              <div class="team-org-rome-senate">
                ${senate.posts.map(postMarkup).join("")}
              </div>
            </section>

            <div class="team-org-rome-flow team-org-rome-flow--senate" aria-hidden="true">→</div>

            <section class="team-org-rome-block team-org-tone--red team-org-rome-veto">
              <header class="team-org-province__header">
                <span>${magistrates.index}</span>
                <h3>${copy.tribune}<small>${copy.tribuneSub}</small></h3>
              </header>
              ${postMarkup(tribune)}
              <div class="team-org-rome-veto-alert">
                <span>${teamOrgIcon("shield")}</span>
                <div>
                  <strong>${copy.veto}</strong>
                  <small>${copy.vetoText}</small>
                </div>
              </div>
            </section>
          </div>

          <div class="team-org-rome-divider">
            <span></span>
            <strong>${copy.reserve}</strong>
            <span></span>
          </div>

          <section class="team-org-rome-reserve" aria-label="${copy.reserve}">
            <div class="team-org-rome-reserve__grid">
              ${reservePosts.map(postMarkup).join("")}
            </div>
          </section>
        </div>
      </section>
    `;
  };

  const renderGreecePanel = (architecture, isActive) => {
    const citizens = architecture.stages[0];
    const council = architecture.stages[1];
    const oversight = architecture.stages[2];
    const [councilChair] = council.posts;
    const [monitor, jury, strategoi] = oversight.posts;
    const processCards = ["agenda", "pool", "vote", "result"].map((key, index) => ({
      icon: ["leaf", "users", "shield", "link"][index], title: copy[key], body: copy[key + "Body"]
    }));
    const deliberationStats = [
      { icon: "link", label: copy.proposals, value: "12" },
      { icon: "clock", label: copy.agreement, value: "72%" },
      { icon: "bolt", label: copy.conflicts, value: "3" },
      { icon: "shield", label: copy.accepted, value: "5" },
      { icon: "users", label: copy.round, value: "2 / 5" }
    ];

    return `
      <section id="team-org-panel-${architecture.key}" role="tabpanel" aria-labelledby="team-tab-${architecture.key}" class="team-org-panel${isActive ? " is-active" : ""}" data-team-org-panel="${architecture.key}"${isActive ? "" : " hidden"}>
        ${summaryMarkup(architecture)}
        ${metricMarkup(metricsFor(architecture))}
        <div class="team-org-greece">
          <section class="team-org-greece-layer team-org-greece-layer--citizens team-org-tone--green">
            <header class="team-org-greece-layer__header">
              <span>${citizens.index}</span>
              <h3>${citizens.title}</h3>
            </header>
            <div class="team-org-greece-citizens">
              ${citizens.posts.map(postMarkup).join("")}
            </div>
            <div class="team-org-greece-board">
              ${teamOrgIcon("link")}
              <strong>${copy.board}</strong>
              <span>${copy.boardText}</span>
            </div>
          </section>

          <div class="team-org-greece-flow" aria-hidden="true"></div>

          <section class="team-org-greece-layer team-org-greece-layer--deliberation team-org-tone--green">
            <header class="team-org-greece-layer__header">
              <span>${council.index}</span>
              <h3>${council.title}</h3>
            </header>
            <div class="team-org-greece-deliberation">
              ${processCards
                .slice(0, 1)
                .map((card) => `
                  <article class="team-org-greece-process">
                    <span>${teamOrgIcon(card.icon)}</span>
                    <strong>${card.title}</strong>
                    <p>${card.body}</p>
                  </article>
                `)
                .join("")}
              <div class="team-org-greece-chair">
                ${postMarkup(councilChair)}
              </div>
              ${processCards
                .slice(1)
                .map((card) => `
                  <article class="team-org-greece-process">
                    <span>${teamOrgIcon(card.icon)}</span>
                    <strong>${card.title}</strong>
                    <p>${card.body}</p>
                  </article>
                `)
                .join("")}
            </div>
            <div class="team-org-greece-stats">
              ${deliberationStats
                .map((item) => `
                  <div class="team-org-greece-stat">
                    <span>${teamOrgIcon(item.icon)}</span>
                    <small>${item.label}</small>
                    <strong>${item.value}</strong>
                  </div>
                `)
                .join("")}
            </div>
          </section>

          <div class="team-org-greece-flow team-org-greece-flow--lower" aria-hidden="true"></div>

          <section class="team-org-greece-bottom">
            <div class="team-org-greece-supervision team-org-tone--blue">
              <header class="team-org-greece-layer__header">
                <span>${oversight.index}</span>
                <h3>${oversight.title}</h3>
              </header>
              <div class="team-org-greece-supervision__posts">
                ${[monitor, jury].map(postMarkup).join("")}
              </div>
            </div>
            <div class="team-org-greece-sidecar team-org-tone--slate">
              <span class="team-org-greece-sidecar__badge">${copy.optional}</span>
              ${postMarkup(strategoi)}
            </div>
          </section>
        </div>
      </section>
    `;
  };

  const renderEgyptPanel = (architecture, isActive) => `
    <section id="team-org-panel-${architecture.key}" role="tabpanel" aria-labelledby="team-tab-${architecture.key}" class="team-org-panel${isActive ? " is-active" : ""}" data-team-org-panel="${architecture.key}"${isActive ? "" : " hidden"}>
      ${summaryMarkup(architecture)}
      ${metricMarkup(metricsFor(architecture))}
      <div class="team-org-egypt">
        <div class="team-org-egypt__pyramid" aria-hidden="true"></div>
        ${architecture.stages
          .map(
            (stage, stageIndex) => `
              <section class="team-org-egypt-row team-org-egypt-row--${stage.index} team-org-tone--amber">
                <header class="team-org-egypt-row__label">
                  <span>${teamOrgIcon(stageIndex === 0 ? "pyramid" : stageIndex === 1 ? "temple" : stageIndex === 2 ? "link" : "shield")}</span>
                  <strong>${stage.title}</strong>
                  <small>${stage.subtitle}</small>
                </header>
                <div class="team-org-egypt-posts" data-count="${stage.posts.length}">
                  ${stage.posts.map(postMarkup).join("")}
                </div>
              </section>
            `
          )
          .join("")}
      </div>
    </section>
  `;

  return `
    <div class="team-org-board">
      <div class="team-org-civilizations" role="tablist" aria-label="${copy.tabs}">
        ${architectures
          .map(
            (item, index) => `
              <button role="tab" id="team-tab-${item.key}" class="team-org-civilization${index === 0 ? " is-active" : ""}" type="button" data-team-org-tab="${item.key}" aria-controls="team-org-panel-${item.key}" aria-selected="${index === 0 ? "true" : "false"}" style="--civilization-accent: ${item.accent}">
                <span class="team-org-civilization__logo">
                  <img src="${item.logo}" alt="" loading="lazy" />
                </span>
                <span class="team-org-civilization__copy">
                  <strong>${item.label}</strong>
                  <small>${item.subtitle}</small>
                </span>
                <span class="team-org-civilization__check" aria-hidden="true">✓</span>
              </button>
            `
          )
          .join("")}
      </div>
      ${architectures
        .map((architecture, index) => {
          const render = { china: renderChinaPanel, rome: renderRomePanel, greece: renderGreecePanel, egypt: renderEgyptPanel };
          return render[architecture.key](architecture, index === 0);
        })
        .join("")}
    </div>
  `;
}


function updateTeamOrgJurisdictionLines(board) {
  const connector = board?.querySelector(".team-org-jurisdiction");
  const svg = connector?.querySelector(".team-org-jurisdiction__lines");
  if (!connector || !svg || getComputedStyle(connector).display === "none") return;

  const connectorRect = connector.getBoundingClientRect();
  const width = Math.max(1, connectorRect.width);
  const height = Math.max(1, connectorRect.height);
  const routeYBase = Math.round(height * 0.28);
  const busY = Math.round(height * 0.56);

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  ["left", "right"].forEach((side) => {
    const source = board.querySelector(`.team-org-post--governs-${side}`);
    const sourceNode = source?.querySelector(".team-org-post__jurisdiction-node");
    const targets = Array.from(board.querySelectorAll(`[data-ministry-group="${side}"] .team-org-ministry`));
    const route = svg.querySelector(`[data-route="${side}"]`);
    const bus = svg.querySelector(`[data-bus="${side}"]`);
    const drops = Array.from(svg.querySelectorAll(`[data-drop="${side}"]`));
    const label = connector.querySelector(`.team-org-jurisdiction__label--${side}`);
    if (!source || !sourceNode || targets.length !== 3 || !route || !bus || drops.length !== 3) return;

    const sourceNodeRect = sourceNode.getBoundingClientRect();
    const sourceX = sourceNodeRect.left + sourceNodeRect.width / 2 - connectorRect.left;
    const startY = sourceNodeRect.top + sourceNodeRect.height / 2 - connectorRect.top;
    const routeY = Math.max(routeYBase, Math.round(startY + 12));
    const targetRects = targets.map((target) => target.getBoundingClientRect());
    const targetXs = targetRects.map((targetRect) => {
      return targetRect.left + targetRect.width / 2 - connectorRect.left;
    });
    const targetTopYs = targetRects.map((targetRect) => {
      return targetRect.top - connectorRect.top;
    });
    const groupX = targetXs.reduce((sum, value) => sum + value, 0) / targetXs.length;
    const minX = Math.min(...targetXs);
    const maxX = Math.max(...targetXs);

    route.setAttribute("d", `M${sourceX.toFixed(1)} ${startY} V${routeY} H${groupX.toFixed(1)} V${busY}`);
    bus.setAttribute("d", `M${minX.toFixed(1)} ${busY} H${maxX.toFixed(1)}`);
    targetXs.forEach((targetX, index) => {
      const dropEndY = Math.max(busY + 8, targetTopYs[index]);
      drops[index].setAttribute("d", `M${targetX.toFixed(1)} ${busY} V${dropEndY}`);
    });
    if (label) {
      label.style.left = `${groupX}px`;
      label.style.top = `${Math.max(routeY + 2, busY - 18)}px`;
    }
  });
}


function updateAllocation(panel, copy) {
  const cards = [...panel.querySelectorAll("[data-weight]")];
  const weights = cards.map(card => card.querySelector("select").value === "Unassigned" ? 0 : Number(card.dataset.weight));
  const shares = decisionShares(weights);
  panel.querySelector(".team-org-metric strong").textContent = weights.filter(Boolean).length;
  cards.forEach((card, i) => {
    const status = card.querySelector(".team-org-status");
    status.className = "team-org-status team-org-status--" + (weights[i] ? "active" : "idle");
    status.textContent = weights[i] ? "▶ " + copy.ready : "⏹ " + copy.idle;
    card.querySelector(".team-org-power b").textContent = shares[i] + "%";
  });
}

function initTeamOrgTabs(board, copy) {
  const tabs = [...board.querySelectorAll("[data-team-org-tab]")];
  const panels = [...board.querySelectorAll("[data-team-org-panel]")];
  const redraw = () => updateTeamOrgJurisdictionLines(board);
  function activate(key) {
    for (const tab of tabs) {
      const selected = tab.dataset.teamOrgTab === key;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.teamOrgPanel !== key;
      panel.classList.toggle("is-active", !panel.hidden);
    }
    if (key === "china") requestAnimationFrame(redraw);
  }
  function followHash() {
    const target = document.getElementById(location.hash.slice(1));
    const panel = target?.closest("[data-team-org-panel]");
    activate(panel?.dataset.teamOrgPanel || target?.dataset.teamOrgTab || "china");
    if (panel) target.scrollIntoView({ behavior: "instant" });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => {
      activate(tab.dataset.teamOrgTab);
      history.replaceState(history.state, "", "#" + tab.id);
    });
    tab.addEventListener("keydown", event => {
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      target.focus();
      target.click();
    });
  });
  for (const panel of panels) {
    panel.querySelectorAll("select").forEach(select => { select.value = select.dataset.model; });
    updateAllocation(panel, copy);
    panel.addEventListener("change", () => updateAllocation(panel, copy));
  }
  followHash();
  window.addEventListener("hashchange", followHash);
  if (window.ResizeObserver) new ResizeObserver(redraw).observe(board);
  else window.addEventListener("resize", redraw, { passive: true });
}

export function renderTeam(content, team, teamOrgIcon) {
  const target = document.querySelector('[data-render="team-page"]');
  if (!target) return;
  target.innerHTML = `
    <div class="team-shell">
      <section class="team-org-section">
        <div class="section-heading">
          <span class="section-heading__marker section-heading__marker--alt"></span>
          <h2>${content.modelsTitle}</h2>
        </div>
        <p class="team-section-summary">${content.modelsSummary}</p>
        ${renderTeamOrgBoard(content.simulation, team, teamOrgIcon)}
      </section>
    </div>
  `;

  initTeamOrgTabs(target.querySelector(".team-org-board"), team.copy);
}
