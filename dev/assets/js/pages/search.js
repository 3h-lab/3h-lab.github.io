import { researchPath } from "./research-path.js";
import { normalize } from "../core/search-text.js";

function buildSearchIndex(data, locale, currentLang, team, goals, transferCases, textFor) {
  const items = [];
  const pushEntry = (type, title, summary, href, keywords = "") => {
    if (!title) return;
    items.push({ type, title, summary: summary || "", href: href || "#", keywords });
  };

  pushEntry("about", locale.about.hero.title, locale.about.hero.summary, "/dev/about.html");
  pushEntry("about", locale.about.sections[3].title, locale.about.sections[3].text, "/dev/about.html#contact");
  pushEntry("history", locale.history.nav.transfer, locale.history.cases.intro, "/dev/history.html#history-transfer");
  const profile = locale.history.profile;
  const { founder, tech } = locale.history;
  pushEntry("history", founder.title, founder.summary, "/dev/history.html#history-path");
  for (const stage of researchPath(founder)) {
    pushEntry("history", stage.title, `${stage.years} · ${stage.text}`, `/dev/history.html#path-${stage.key}`);
  }
  pushEntry("history", tech.headline, `${tech.method} ${tech.duration} · ${tech.limit}`, "/dev/history.html#history-tech");
  pushEntry("history", `${profile.name} · ${profile.role}`, profile.summary, "/dev/history.html#history-founder");
  for (const { key, years } of transferCases) {
    const item = locale.history.cases[key];
    pushEntry("history", item.title, `${years} · ${item.text}`, `/dev/history.html#transfer-${key}`);
  }
  pushEntry("team", locale.team.hero.title, locale.team.hero.summary, "/dev/team.html");
  pushEntry("history", locale.history.hero.title, locale.history.hero.summary, "/dev/history.html");
  pushEntry("hedge", locale.hedge.hero.title, locale.hedge.hero.summary, "/dev/hedge.html");
  pushEntry("horizon", locale.horizon.hero.title, locale.horizon.hero.summary, "/dev/horizon.html");
  pushEntry("track", locale.tracks.hero.title, locale.tracks.hero.summary, "/dev/tracks.html");
  pushEntry("experiment", locale.experiments.hero.title, locale.experiments.hero.summary, "/dev/experiments.html");
  pushEntry("note", locale.notes.hero.title, locale.notes.hero.summary, "/dev/notes.html");
  pushEntry("library", locale.library.hero.title, locale.library.hero.summary, "/dev/library.html");
  pushEntry("talk", locale.talks.hero.title, locale.talks.hero.summary, "/dev/talks.html");
  pushEntry("news", locale.news.hero.title, locale.news.hero.summary, "/dev/news.html");
  pushEntry("publication", locale.publications.hero.title, locale.publications.hero.summary, "/dev/publications.html");

  for (const goal of goals) {
    const { question, metric } = locale.sdg.questions[Number(goal.id)];
    pushEntry("sdg", `SDG ${goal.id} · ${goal[currentLang]}`, `${question} ${metric}`, goal.href, `${goal.indicator} ${locale.sdg.questions[Number(goal.id)].method}`);
  }
  for (const page of ["hedge", "horizon"]) {
    for (const brief of locale[page].sections) {
      const href = `/dev/${page}.html#${brief.anchor}`;
      pushEntry(page, brief.title, brief.text, href, [...brief.points, brief.detail].join(" "));
      pushEntry(page, locale[page].exampleLabel + " · " + brief.example.title,
        brief.example.body, href + "-example", brief.title);
    }
  }

  for (const model of team.models) {
    pushEntry("team", `${model.label} · ${model.subtitle}`, model.summaryBody, `/dev/team.html#team-tab-${model.key}`);
    for (const post of model.posts) {
      pushEntry("team", `${model.label} · ${post.role}`, post.duties.join(" · "), `/dev/team.html#${post.id}`);
    }
  }

  for (const kind of ["track", "experiment", "note"]) {
    const page = `${kind}s`;
    for (const item of data[page] || []) {
      const field = key => textFor(item, currentLang, key);
      const keywords = ["body", "example", "limit", "referenceLabel"].map(field).join(" ");
      pushEntry(kind, field("title"), field("excerpt"), `/dev/${page}.html#${item.id}`, keywords);
    }
  }
  (data.resources || []).forEach((item) => {
    pushEntry("library", textFor(item, currentLang, "title"), textFor(item, currentLang, "description"), `/dev/library.html#${item.id}`);
  });
  for (const patent of data.heritageLibrary || []) {
    pushEntry("history", patent.title[currentLang], `${locale.history.library.filters.patent} · ${patent.id}`,
      `/dev/history.html?records=patent#${patent.id}`, `${patent.title.zh} ${patent.title.en}`);
  }
  (data.talks || []).forEach((item) => {
    pushEntry("talk", textFor(item, currentLang, "title"), textFor(item, currentLang, "location"), `/dev/talks.html#${item.id}`, `${item.date} ${textFor(item, currentLang, "category")} ${item.title.en}`);
  });
  (data.news || []).forEach((item) => {
    pushEntry("news", textFor(item, currentLang, "title"), textFor(item, currentLang, "summary"), `/dev/news.html#${item.id}`, `${item.date} ${textFor(item, currentLang, "body")} ${item.title.en}`);
  });
  (data.publications || []).forEach((item) => {
    const title = textFor(item, currentLang, "title");
    const citation = [item.date, item.authors.en, item.venue.en, item.doi];
    const keywords = [item.title.en, item.title.zh, item.link, ...item.topics.map(key => locale.publications.topics[key])];
    pushEntry("publication", title, citation.join(" · "), `/dev/publications.html#${item.id}`, keywords.join(" "));
  });
  return items;
}

export function matchEntries(index, query, goals) {
  const keyword = normalize(query.trim());
  const number = keyword.match(/^(?:sdg|odd)\s*0?([1-9]|1[0-7])$/)?.[1];
  const goal = goals.find(item => number ? Number(item.id) === Number(number) : item.indicator === keyword);
  if (goal) return index.filter(item => item.type === "sdg" && item.href === goal.href);
  if (!keyword) return index;
  const terms = keyword.split(/\s+/);
  return index.filter(item => terms.every(term => item.searchText.includes(term)));
}

export function renderSearchPage(data, locale, currentLang, team, goals, transferCases, textFor, icon) {
  const target = document.querySelector('[data-render="search-page"]');
  if (!target) return;
  const labels = locale.search;
  const typeLabels = { all: labels.allTab, ...labels.types, sdg: currentLang === "fr" ? "ODD" : "SDG" };
  const index = buildSearchIndex(data, locale, currentLang, team, goals, transferCases, textFor);
  for (const item of index) {
    item.searchText = normalize([item.title, item.summary, item.keywords, typeLabels[item.type]].join(" "));
  }
  const types = ["all", ...new Set(index.map(item => item.type))];
  const params = new URLSearchParams(location.search);
  let activeType = types.includes(params.get("type")) ? params.get("type") : "all";

  target.innerHTML = `
    <div class="search-shell">
      <div class="search-head" role="search" aria-label="${labels.searchLabel}">
        <label class="publications-search search-shell__input">
          <span class="sr-only">${labels.searchLabel}</span>
          <span class="publications-search__icon" aria-hidden="true">${icon}</span>
          <input type="search" placeholder="${labels.searchPlaceholder}" data-site-search />
        </label>
        <div class="news-tabs" role="group" aria-label="${labels.category}" data-search-tabs>
          ${types.map(type => `<button class="news-tab" type="button" data-search-type="${type}">${typeLabels[type]} <span></span></button>`).join("")}
        </div>
        <select data-search-select aria-label="${labels.category}">
          ${types.map(type => `<option value="${type}"></option>`).join("")}
        </select>
        <div class="search-status">
          <p class="news-count" role="status" data-search-count></p>
          <button type="button" data-clear-search>${labels.clear}</button>
        </div>
      </div>
      <div class="search-list" data-search-list></div>
    </div>`;

  const input = target.querySelector("[data-site-search]");
  const count = target.querySelector("[data-search-count]");
  const list = target.querySelector("[data-search-list]");
  const tabs = target.querySelectorAll("[data-search-type]");
  const select = target.querySelector("[data-search-select]");
  const reset = target.querySelector("[data-clear-search]");
  input.value = params.get("q") || "";

  function renderList() {
    const query = input.value.trim();
    const url = new URL(location.href);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    if (activeType === "all") url.searchParams.delete("type");
    else url.searchParams.set("type", activeType);
    if (location.href !== url.href) history.replaceState(history.state, "", url);
    reset.hidden = !query && activeType === "all";

    // 分类数量按整个查询计算，不受当前选中分类限制。
    const matches = matchEntries(index, query, goals);
    const totals = { all: matches.length };
    for (const item of matches) totals[item.type] = (totals[item.type] || 0) + 1;
    tabs.forEach((tab, i) => {
      const type = tab.dataset.searchType;
      const total = totals[type] || 0;
      tab.classList.toggle("is-active", type === activeType);
      tab.setAttribute("aria-pressed", String(type === activeType));
      tab.querySelector("span").textContent = total;
      select.options[i].textContent = `${typeLabels[type]} (${total})`;
    });
    select.value = activeType;
    const filtered = activeType === "all" ? matches : matches.filter(item => item.type === activeType);
    count.textContent = `${labels.resultsLabel}: ${filtered.length}`;
    list.innerHTML = filtered.map(item => `
      <article class="search-row">
        <div class="search-row__meta"><span class="chip">${typeLabels[item.type]}</span></div>
        <h2><a href="${item.href}">${item.title}</a></h2>
        <p>${item.summary}</p>
      </article>
    `).join("") || `<p class="news-empty">${labels.empty}</p>`;
    if (!filtered.length && matches.length) {
      const showAll = document.createElement("button");
      showAll.className = "button button--ghost";
      showAll.textContent = `${labels.showAll} (${matches.length})`;
      showAll.onclick = () => {
        activeType = "all";
        renderList();
        input.focus();
      };
      list.append(showAll);
    }
  }

  input.addEventListener("input", renderList);
  reset.onclick = () => {
    input.value = "";
    activeType = "all";
    renderList();
    input.focus();
  };
  select.onchange = () => {
    activeType = select.value;
    renderList();
  };
  for (const tab of tabs) {
    tab.onclick = () => {
      activeType = tab.dataset.searchType;
      renderList();
    };
  }
  renderList();
}
