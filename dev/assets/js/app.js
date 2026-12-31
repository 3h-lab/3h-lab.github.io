import { bindNavigation } from "./core/navigation.js";
import { aboutMarkup, briefMarkup, transferCases, transferMarkup } from "./pages/briefs.js?v=examples-26";
import { readingMarkup, textFor, trackIndex } from "./pages/reading.js";
import { applyLocaleToDom, getSupportedLanguages, loadLocale, resolveInitialLanguage, setLanguage, translate } from "/dev/assets/js/i18n.js";
import { readPreview } from "/dev/assets/js/auth.js?v=preview-13";
import { getJson, loadAllData, loadDataKeys } from "/dev/assets/js/core/data.js?v=reading-20";
import { renderSiteFrame } from "/dev/assets/js/core/framework.js?v=routes-24";
import { renderHistoryRecords } from "/dev/assets/js/pages/history-records.js?v=static-22";
import { renderResearchPath } from "/dev/assets/js/pages/research-path.js?v=media-25";

function languageFlagMarkup(lang) {
  const flagMap = {
    zh: `
      <svg viewBox="0 0 28 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="28" height="20" fill="#de2910"/>
        <path d="M5.1 3.2 5.8 5.3 8 5.3 6.2 6.6 6.9 8.6 5.1 7.3 3.3 8.6 4 6.6 2.2 5.3 4.4 5.3Z" fill="#ffde00"/>
        <path d="M10.2 2.2 10.5 3.1 11.5 3.1 10.7 3.7 11 4.7 10.2 4 9.4 4.7 9.7 3.7 8.9 3.1 9.9 3.1Z" fill="#ffde00"/>
        <path d="M12.2 4.4 12.5 5.3 13.5 5.3 12.7 5.9 13 6.9 12.2 6.2 11.4 6.9 11.7 5.9 10.9 5.3 11.9 5.3Z" fill="#ffde00"/>
        <path d="M12.1 7.3 12.4 8.2 13.4 8.2 12.6 8.8 12.9 9.8 12.1 9.1 11.3 9.8 11.6 8.8 10.8 8.2 11.8 8.2Z" fill="#ffde00"/>
        <path d="M10 9.5 10.3 10.4 11.3 10.4 10.5 11 10.8 12 10 11.3 9.2 12 9.5 11 8.7 10.4 9.7 10.4Z" fill="#ffde00"/>
      </svg>
    `,
    en: `
      <svg viewBox="0 0 28 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="28" height="20" fill="#1f4aa8"/>
        <path d="M0 0 28 20M28 0 0 20" stroke="#fff" stroke-width="4"/>
        <path d="M0 0 28 20M28 0 0 20" stroke="#c8102e" stroke-width="2"/>
        <path d="M14 0v20M0 10h28" stroke="#fff" stroke-width="6"/>
        <path d="M14 0v20M0 10h28" stroke="#c8102e" stroke-width="3.2"/>
      </svg>
    `,
    fr: `
      <svg viewBox="0 0 28 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="9.34" height="20" fill="#1b4db3"/>
        <rect x="9.33" width="9.34" height="20" fill="#fff"/>
        <rect x="18.66" width="9.34" height="20" fill="#e53b35"/>
      </svg>
    `,
    de: `
      <svg viewBox="0 0 28 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="28" height="6.67" fill="#111"/>
        <rect y="6.67" width="28" height="6.67" fill="#d52828"/>
        <rect y="13.34" width="28" height="6.66" fill="#f2c230"/>
      </svg>
    `
  };
  return flagMap[lang] || flagMap.en;
}

function buildLanguageSwitcher(currentLang, label) {
  const names = { zh: "中文", en: "English", fr: "Français", de: "Deutsch" };
  const languageLabelMap = {
    zh: "中文",
    en: "EN",
    fr: "FR",
    de: "DE"
  };
  const wrap = document.createElement("div");
  wrap.className = "language-switcher";
  wrap.innerHTML = `
    <button class="language-switcher__trigger" type="button" aria-controls="language-options" aria-expanded="false" aria-label="${languageLabelMap[currentLang]} · ${label}: ${names[currentLang]}">
      <span class="language-switcher__flag">${languageFlagMarkup(currentLang)}</span>
      <span class="language-switcher__label">${languageLabelMap[currentLang] || String(currentLang).toUpperCase()}</span>
    </button>
    <div class="language-switcher__menu" id="language-options" inert>
      ${getSupportedLanguages()
        .map(
          (lang) => `
            <button class="language-switcher__option${lang === currentLang ? " is-active" : ""}" type="button" lang="${lang}" data-lang-option="${lang}" aria-label="${languageLabelMap[lang]} · ${names[lang]}" aria-current="${lang === currentLang}">
              <span class="language-switcher__flag">${languageFlagMarkup(lang)}</span>
              <span class="language-switcher__label">${languageLabelMap[lang] || String(lang).toUpperCase()}</span>
            </button>
          `
        )
        .join("")}
    </div>
  `;
  return wrap;
}

function brandMarkup() {
  return `
    <span class="brand__mark" aria-hidden="true">
      <span class="brand__glyph-text">अ</span>
    </span>
    <span class="brand__text">
      <span class="brand__name">3H Lab</span>
      <span class="brand__sub">अनंत</span>
    </span>
  `;
}

function previewHref() {
  return readPreview() ? "/dev/dashboard.html" : "/dev/access.html";
}

window.addEventListener("pageshow", event => {
  if (!event.persisted) return;
  const href = previewHref();
  document.querySelectorAll("[data-preview-link]").forEach(link => { link.href = href; });
});

function accessIconMarkup() {
  return `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 3L18.5 6V11.2C18.5 15.6 15.7 19.7 12 21C8.3 19.7 5.5 15.6 5.5 11.2V6L12 3Z" stroke="currentColor" stroke-width="1.6"/>
      <path d="M9.8 11.8L11.2 13.2L14.6 9.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

function searchIconMarkup() {
  return `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="11" cy="11" r="5.8" stroke="currentColor" stroke-width="1.6"/>
      <path d="M15.4 15.4L20 20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  `;
}

function buildHeaderMenus(locale) {
  const groups = {
    history: ["publications", "library", "about"],
    hedge: ["tracks", "experiments", "notes"],
    horizon: ["team", "news", "talks"]
  };
  return Object.entries(groups).map(([key, pages]) => ({
    key, pages,
    items: [
      ...Object.entries(locale[key].nav).map(([id, label]) => ({
        href: `/dev/${key}.html#${key}-${id}`, label
      })),
      ...pages.map(page => ({ href: `/dev/${page}.html`, label: locale.nav[page] }))
    ]
  }));
}

function buildHeaderMenuLinkMarkup(locale, menu, currentPage) {
  const { key, pages, items } = menu;
  const current = currentPage === key;
  return `
    <li class="site-nav__item site-nav__item--has-menu${current || pages.includes(currentPage) ? " is-current" : ""}">
      <a class="site-nav__link" href="/dev/${key}.html" ${current ? 'aria-current="page"' : ""}>
        ${locale.nav[key]}
      </a>
      <button class="site-nav__expand" type="button" aria-controls="nav-${key}" aria-expanded="false" aria-label="${locale.nav[key]} · ${locale.nav.menu}">
        <span>${locale.nav[key]}</span><span class="site-nav__caret" aria-hidden="true">▾</span>
      </button>
      <div class="site-nav__dropdown" id="nav-${key}" inert>
        <div class="site-nav__dropdown-inner">
          <a class="site-nav__dropdown-overview" href="/dev/${key}.html">
            <span class="site-nav__dropdown-kicker">${locale[key].hero.title}</span>
          </a>
          <div class="site-nav__dropdown-list">
            ${items.map(item => `
              <a class="site-nav__dropdown-link" href="${item.href}" ${item.href === `/dev/${currentPage}.html` ? 'aria-current="page"' : ""}>
                <span class="site-nav__dropdown-link-text">${item.label}</span>
                <span class="site-nav__dropdown-link-arrow" aria-hidden="true">→</span>
              </a>`).join("")}
          </div>
        </div>
      </div>
    </li>`;
}

function renderHeader(locale, currentLang, data) {
  const target = document.querySelector("[data-site-header]");
  if (!target) return;

  const currentPage = document.body.dataset.page;
  const navMenus = buildHeaderMenus(locale);
  const main = document.querySelector("main");
  main.id ||= "main-content";
  main.tabIndex = -1;
  target.className = "site-header";
  target.innerHTML = `
    <a class="skip-main" href="#${main.id}">${locale.nav.skip}</a>
    <div class="site-header__inner">
      <a class="brand" href="/dev/index.html" aria-label="अ 3H Lab अनंत">
        ${brandMarkup()}
      </a>
      <nav class="site-nav" id="primary-nav" aria-label="${locale.nav.menu}">
        <div class="site-nav__tools">
          <a href="/dev/search.html">${searchIconMarkup()}${locale.nav.search}</a>
          <a data-preview-link href="${previewHref()}">${accessIconMarkup()}${locale.nav.access}</a>
        </div>
        <ul class="site-nav__list">
          ${navMenus.map(menu => buildHeaderMenuLinkMarkup(locale, menu, currentPage)).join("")}
        </ul>
      </nav>
      <div class="header-actions">
        <div data-language-switcher></div>
        <a class="access-icon access-icon--search" href="/dev/search.html" aria-label="${translate(locale, "nav.search")}">
          ${searchIconMarkup()}
        </a>
        <a class="access-icon" data-preview-link href="${previewHref()}" title="${locale.nav.access}" aria-label="${locale.nav.access}">
          ${accessIconMarkup()}
        </a>
        <button class="mobile-toggle" type="button" aria-label="${locale.nav.menu}" aria-controls="primary-nav" aria-expanded="false"><span></span></button>
      </div>
    </div>
  `;

  target.querySelector("[data-language-switcher]").replaceWith(buildLanguageSwitcher(currentLang, locale.nav.language));

  bindNavigation(target, lang => {
    const url = new URL(location.href);
    url.searchParams.set("lang", setLanguage(lang));
    location.assign(url);
  });

  const heroAnchor = document.querySelector(".hero, .page-hero--about, .page-hero--hedge, .page-hero--horizon");

  const updateHeaderState = () => {
    const isScrolled = window.scrollY > 14;
    const heroBottom = heroAnchor
      ? heroAnchor.offsetTop + heroAnchor.offsetHeight - target.offsetHeight - 12
      : -1;
    const isOnHero = heroAnchor ? window.scrollY < heroBottom : false;

    target.classList.toggle("is-scrolled", isScrolled);
    target.classList.toggle("is-on-hero", isOnHero);
  };

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });
  window.addEventListener("resize", updateHeaderState);
}

function renderResearchBriefs(page, locale) {
  const target = document.querySelector(`[data-render="${page}-sections"]`);
  if (!target) return;
  // 翻译时保留章节和算例的锚点，避免浏览器丢失 :target 与展开状态。
  if (!target.querySelector(".brief-example")) {
    target.innerHTML = briefMarkup(page, locale);
  } else if (document.documentElement.lang !== "en") {
    const template = document.createElement("template");
    template.innerHTML = briefMarkup(page, locale);
    for (const article of template.content.querySelectorAll("article")) {
      const current = target.querySelector("#" + article.id);
      for (const part of article.querySelectorAll("header, div > p, ul, details, aside, figure")) {
        const node = current.querySelector(part.matches("p") ? "div > p" : part.localName);
        node.replaceChildren(...part.childNodes);
      }
    }
  }
  const revealExample = () => {
    const example = document.getElementById(location.hash.slice(1));
    if (target.contains(example) && example.matches("details.brief-example")) {
      example.open = true;
    }
  };
  revealExample();
  window.addEventListener("hashchange", revealExample);
}

function renderHeritage(locale, data, currentLang, profile) {
  const founderProfile = document.querySelector('[data-render="history-founder-profile"]');
  // 英文已静态生成，保留首屏图片节点，避免加载途中重新创建。
  if (founderProfile && (currentLang !== "en" || !founderProfile.childElementCount)) {
    founderProfile.innerHTML = profile.renderFounderProfileMarkup(locale.history.profile);
  }

  if (currentLang !== "en" || !document.querySelector(".research-timeline li")) {
    renderResearchPath(locale.history.founder);
  }

  renderTransferCases(locale);
  renderHistoryRecords(data, locale.history, currentLang);
}

function renderTransferCases(locale) {
  const root = document.querySelector('[data-render="transfer-cases"]');
  if (root) root.innerHTML = transferMarkup(locale);
}

function renderHedge(locale) {
  renderResearchBriefs("hedge", locale);
}

function renderHorizon(locale) {
  renderResearchBriefs("horizon", locale);
}

function renderEditorialList(selector, items, currentLang, labels = {}) {
  const target = document.querySelector(selector);
  if (!target) return;
  target.className = "reading-list";
  target.innerHTML = readingMarkup(items, currentLang, labels);
}

function renderAbout(locale) {
  const target = document.querySelector('[data-render="about-sections"]');
  if (target) target.innerHTML = aboutMarkup(locale);
}




function renderTracksPage(data, locale, currentLang) {
  const directory = document.querySelector('[data-render="track-map"]');
  if (!directory) return;
  directory.setAttribute("aria-label", locale.tracks.hero.title);
  directory.innerHTML = trackIndex(data.tracks, currentLang);
  renderEditorialList('[data-render="tracks-page"]', data.tracks, currentLang);
}

function renderNewsPage(data, locale, currentLang) {
  const target = document.querySelector('[data-render="news-page"]');
  if (!target) return;
  const labels = locale.news;
  const items = [...data.news].sort((a, b) => b.date.localeCompare(a.date));
  const groups = new Map([["all", labels.allTab]]);
  for (const item of items) groups.set(item.group, textFor(item, currentLang, "category"));
  target.innerHTML = `
    <div class="news-shell">
      <div class="news-head">
        <div class="news-tabs" data-news-tabs>
          ${Array.from(groups, ([id, label]) => `<button class="news-tab" type="button" data-news-tab="${id}">${label}</button>`).join("")}
        </div>
        <p class="news-count" data-news-count aria-live="polite"></p>
      </div>
      <div class="reading-list" data-news-list></div>
    </div>`;

  const tabs = target.querySelectorAll("[data-news-tab]");
  const count = target.querySelector("[data-news-count]");
  const url = new URL(location.href);
  const selected = url.searchParams.get("group");
  function show(group) {
    for (const tab of tabs) {
      const active = tab.dataset.newsTab === group;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    }
    const filtered = items.filter(item => group === "all" || item.group === group);
    count.textContent = `${labels.resultsLabel}: ${filtered.length}`;
    renderEditorialList("[data-news-list]", filtered, currentLang);
  }

  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      const group = tab.dataset.newsTab;
      const next = new URL(location.href);
      next.hash = "";
      if (group === "all") next.searchParams.delete("group");
      else next.searchParams.set("group", group);
      history.replaceState(history.state, "", next);
      show(group);
    });
  }
  function revealEntry() {
    const id = location.hash.slice(1);
    if (!items.some(item => item.id === id) || document.getElementById(id)) return;
    const next = new URL(location.href);
    next.searchParams.delete("group");
    history.replaceState(history.state, "", next);
    show("all");
    document.getElementById(id).scrollIntoView({ behavior: "instant" });
  }
  show(groups.has(selected) ? selected : "all");
  revealEntry();
  window.addEventListener("hashchange", revealEntry);
}

function runRenderStep(label, task) {
  try {
    return task();
  } catch (error) {
    console.error(`[3H Lab] render step failed: ${label}`, error);
    return null;
  }
}

const PAGE_DATA_DEPENDENCIES = {
  home: ["news"],
  history: ["heritageLibrary", "publications"],
  tracks: ["tracks"],
  experiments: ["experiments"],
  notes: ["notes"],
  library: ["resources"],
  publications: ["publications"],
  news: ["news"],
  talks: ["talks"],
  dashboard: ["resources", "notes", "talks", "news"],
  search: ["tracks", "experiments", "notes", "resources", "talks", "news", "publications", "heritageLibrary"]
};

function getCurrentPageKey() {
  return document.body.dataset.page || "";
}

function resolveDataDependencies(pageKey) {
  if (pageKey === "all") return null;
  return PAGE_DATA_DEPENDENCIES[pageKey] || [];
}

function localizeMetadata(page, locale, goals) {
  const number = Number(document.body.dataset.sdgId);
  let hero = locale[page]?.hero;
  if (page === "home") hero = { title: locale.home.focus.question, summary: locale.home.focus.method };
  if (page === "dashboard") hero = locale.access.hero;
  if (page === "access") hero = { ...locale.access.hero, title: locale.nav.access };
  if (page === "not-found") hero = { title: locale.nav.missing, summary: locale.nav.explanation };
  if (page === "sdg") {
    const { question, method } = locale.sdg.questions[number];
    hero = { title: `SDG ${number}: ${goals[number - 1][document.documentElement.lang]}`, summary: question + " " + method };
  }
  if (!hero?.title || !hero.summary) return;
  document.title = hero.title.includes("3H Lab") ? hero.title : hero.title + " | 3H Lab";
  document.querySelector('meta[name="description"]').content = hero.summary;
  for (const [key, value] of [["title", document.title], ["description", hero.summary]]) {
    const tag = document.querySelector(`meta[property="og:${key}"]`);
    if (tag) tag.content = value;
  }
  const structured = document.querySelector('script[type="application/ld+json"]');
  if (structured) {
    const schema = JSON.parse(structured.textContent);
    schema.description = hero.summary;
    if (page !== "home") {
      schema.inLanguage = document.documentElement.lang;
      schema.name = document.title;
    }
    structured.textContent = JSON.stringify(schema);
  }
}

async function main() {
  const urlLang = new URLSearchParams(window.location.search).get("lang");
  const currentLang = setLanguage(urlLang || resolveInitialLanguage());
  const pageKey = getCurrentPageKey();
  if (pageKey === "dashboard" && !readPreview()) {
    location.replace("/dev/access.html");
    return;
  }
  const dataDependencies = resolveDataDependencies(pageKey);
  const dataPromise = dataDependencies === null ? loadAllData() : loadDataKeys(dataDependencies);
  const showTeam = pageKey === "team" || pageKey === "all";
  const teamData = showTeam || pageKey === "search"
    ? import("./pages/team-models.js").then(module => module.loadTeamModels(currentLang))
    : null;
  const showGoal = pageKey === "sdg" || pageKey === "all";
  const [locale, data, team, teamPage, preview, home, publications, catalog, sdg, context, search, profile] = await Promise.all([
    loadLocale(currentLang), dataPromise, teamData, showTeam ? import("./pages/team.js") : null,
    ["access", "dashboard", "all"].includes(pageKey) ? import("./pages/dashboard.js?v=preview-13") : null,
    ["home", "all"].includes(pageKey) ? import("./pages/home.js?v=media-25") : null,
    ["publications", "all"].includes(pageKey) ? import("./pages/publications.js?v=static-22") : null,
    showGoal || ["home", "search"].includes(pageKey) ? import("./pages/goals.js") : null,
    showGoal ? import("./pages/sdg.js?v=static-22") : null,
    showGoal ? getJson(`/dev/locales/sdg/${currentLang}.json?v=goals-18`).catch(() => null) : null,
    ["search", "all"].includes(pageKey) ? import("./pages/search.js?v=examples-26") : null,
    showTeam || pageKey === "history" ? import("./pages/profile.js?v=media-25") : null
  ]);

  if (currentLang !== "en") localizeMetadata(pageKey, locale, catalog?.goals);
  runRenderStep("site-frame", () =>
    renderSiteFrame({
      locale,
      currentLang,
      data,
      renderHeader,
      brand: brandMarkup(),
      preview: previewHref(),
      applyLocaleToDom
    })
  );

  const renderers = {
    home: () => home.renderHomePage({
      locale,
      currentLang,
      data,
      goals: catalog.goals
    }),
    sdg: () => sdg.renderSdgPost(locale, currentLang, catalog.goals, context),
    about: () => renderAbout(locale),
    team: () => teamPage.renderTeam(locale.team, team, profile.teamOrgIcon),
    tracks: () => renderTracksPage(data, locale, currentLang),
    experiments: () => renderEditorialList('[data-render="experiments-page"]', data.experiments, currentLang),
    notes: () => renderEditorialList('[data-render="notes-page"]', data.notes, currentLang, locale.notes),
    library: () => renderEditorialList('[data-render="library-page"]', data.resources, currentLang),
    news: () => renderNewsPage(data, locale, currentLang),
    publications: () => publications.renderPublicationsPage(data.publications, locale.publications, currentLang, searchIconMarkup()),
    search: () => search.renderSearchPage(data, locale, currentLang, team, catalog.goals, transferCases, textFor, searchIconMarkup()),
    talks: () => renderEditorialList('[data-render="talks-page"]', data.talks, currentLang),
    access: () => preview.renderAccess(locale),
    dashboard: () => preview.renderDashboard(data, locale, currentLang),
    history: () => renderHeritage(locale, data, currentLang, profile),
    hedge: () => renderHedge(locale),
    horizon: () => renderHorizon(locale),
  };
  if (pageKey === "all") {
    Object.entries(renderers).forEach(([key, render]) => runRenderStep(key, render));
  } else if (Object.hasOwn(renderers, pageKey)) {
    runRenderStep(pageKey, renderers[pageKey]);
  }

  if (document.querySelector("a[data-figure]")) {
    import("./pages/figure-viewer.js?v=routes-24").then(module => module.bindFigures(locale))
      .catch(error => console.warn("看图窗口不可用，保留原图链接。", error));
  }
  const anchor = document.getElementById(location.hash.slice(1));
  if (anchor) {
    anchor.scrollIntoView({ behavior: "instant" });
  }
}

main().catch((error) => {
  console.error("3H Lab bootstrap error:", error);
});
