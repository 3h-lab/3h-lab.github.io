import { bindNavigation } from "./core/navigation.js";
import { applyLocaleToDom, getSupportedLanguages, loadLocale, resolveInitialLanguage, setLanguage, translate } from "/assets/js/i18n.js";
import { readPreview } from "/assets/js/auth.js?v=preview-13";
import { loadAllData, loadDataKeys } from "/assets/js/core/data.js";
import { renderSiteFrame } from "/assets/js/core/framework.js";
import { renderHistoryRecords } from "/assets/js/pages/history-records.js";
import { renderResearchPath, researchPath } from "/assets/js/pages/research-path.js";

const DEFAULT_ORG_LOGOS = [
  { src: "/assets/img/org_logo/bjtu.png", alt: "BJTU", shape: "square" },
  { src: "/assets/img/org_logo/enpc.png", alt: "ENPC", shape: "portrait" },
  { src: "/assets/img/org_logo/eth.png", alt: "ETH Zurich", shape: "ultra-wide" },
  { src: "/assets/img/org_logo/oies.png", alt: "OIES", shape: "wide" },
  { src: "/assets/img/org_logo/psi.png", alt: "PSI", shape: "wide" },
  { src: "/assets/img/org_logo/sls.png", alt: "Swiss Light Source", shape: "ultra-wide" },
  { src: "/assets/img/org_logo/toyota.png", alt: "Toyota", shape: "square" },
  { src: "/assets/img/org_logo/tum.png", alt: "TUM", shape: "portrait" },
  { src: "/assets/img/org_logo/unece.jpg", alt: "UNECE", shape: "square" },
  { src: "/assets/img/org_logo/unfccc.png", alt: "UNFCCC", shape: "square" },
  { src: "/assets/img/org_logo/ur1.png", alt: "University of Rennes 1", shape: "wide" },
];

const HOME_SDG_ITEMS = [
  {"id":"01","href":"/sdg/1.html","pillarHref":"/history.html","zh":"无贫穷","en":"No Poverty","fr":"Pas de pauvreté","de":"Keine Armut"},
  {"id":"02","href":"/sdg/2.html","pillarHref":"/history.html","zh":"零饥饿","en":"Zero Hunger","fr":"Faim zéro","de":"Kein Hunger"},
  {"id":"03","href":"/sdg/3.html","pillarHref":"/history.html","zh":"良好健康与福祉","en":"Good Health and Well-being","fr":"Bonne santé et bien-être","de":"Gesundheit und Wohlergehen"},
  {"id":"04","href":"/sdg/4.html","pillarHref":"/history.html","zh":"优质教育","en":"Quality Education","fr":"Éducation de qualité","de":"Hochwertige Bildung"},
  {"id":"05","href":"/sdg/5.html","pillarHref":"/horizon.html","zh":"性别平等","en":"Gender Equality","fr":"Égalité entre les sexes","de":"Geschlechtergleichheit"},
  {"id":"06","href":"/sdg/6.html","pillarHref":"/history.html","zh":"清洁饮水和卫生设施","en":"Clean Water and Sanitation","fr":"Eau propre et assainissement","de":"Sauberes Wasser und Sanitärversorgung"},
  {"id":"07","href":"/sdg/7.html","pillarHref":"/hedge.html","zh":"经济适用的清洁能源","en":"Affordable and Clean Energy","fr":"Énergie propre et d’un coût abordable","de":"Bezahlbare und saubere Energie"},
  {"id":"08","href":"/sdg/8.html","pillarHref":"/hedge.html","zh":"体面工作和经济增长","en":"Decent Work and Economic Growth","fr":"Travail décent et croissance économique","de":"Menschenwürdige Arbeit und Wirtschaftswachstum"},
  {"id":"09","href":"/sdg/9.html","pillarHref":"/hedge.html","zh":"产业、创新和基础设施","en":"Industry, Innovation and Infrastructure","fr":"Industrie, innovation et infrastructure","de":"Industrie, Innovation und Infrastruktur"},
  {"id":"10","href":"/sdg/10.html","pillarHref":"/horizon.html","zh":"减少不平等","en":"Reduced Inequalities","fr":"Inégalités réduites","de":"Weniger Ungleichheiten"},
  {"id":"11","href":"/sdg/11.html","pillarHref":"/hedge.html","zh":"可持续城市和社区","en":"Sustainable Cities and Communities","fr":"Villes et communautés durables","de":"Nachhaltige Städte und Gemeinden"},
  {"id":"12","href":"/sdg/12.html","pillarHref":"/hedge.html","zh":"负责任消费和生产","en":"Responsible Consumption and Production","fr":"Consommation et production responsables","de":"Nachhaltige Konsum- und Produktionsmuster"},
  {"id":"13","href":"/sdg/13.html","pillarHref":"/horizon.html","zh":"气候行动","en":"Climate Action","fr":"Mesures relatives à la lutte contre les changements climatiques","de":"Maßnahmen zum Klimaschutz"},
  {"id":"14","href":"/sdg/14.html","pillarHref":"/horizon.html","zh":"水下生物","en":"Life Below Water","fr":"Vie aquatique","de":"Leben unter Wasser"},
  {"id":"15","href":"/sdg/15.html","pillarHref":"/horizon.html","zh":"陆地生物","en":"Life on Land","fr":"Vie terrestre","de":"Leben an Land"},
  {"id":"16","href":"/sdg/16.html","pillarHref":"/horizon.html","zh":"和平、正义与强大机构","en":"Peace, Justice and Strong Institutions","fr":"Paix, justice et institutions efficaces","de":"Frieden, Gerechtigkeit und starke Institutionen"},
  {"id":"17","href":"/sdg/17.html","pillarHref":"/horizon.html","zh":"促进目标实现的伙伴关系","en":"Partnerships for the Goals","fr":"Partenariats pour la réalisation des objectifs","de":"Partnerschaften zur Erreichung der Ziele"}
];

function buildRegionFlag(source) {
  const countryCodeMap = {
    AT: "at",
    CN: "cn",
    FR: "fr",
    DE: "de",
    CH: "ch",
    UK: "gb",
    GB: "gb",
    US: "us",
    IT: "it",
    AE: "ae",
    JP: "jp",
    TR: "tr"
  };
  const regionCodeMap = {
    EU: "eu",
    UN: "un"
  };
  const code = (regionCodeMap[source] || countryCodeMap[source] || "un").toLowerCase();
  return {
    src: `/assets/img/flag/${code}.svg`,
    alt: source,
    shape: source === "CH" ? "square" : "rect"
  };
}



function textFor(item, lang, key) {
  return item?.[key]?.[lang] ?? item?.[key]?.en ?? "";
}

function splitKeywords(value) {
  return String(value || "")
    .split(/[;；]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function listFor(item, lang, key) {
  return item?.[key]?.[lang] ?? item?.[key]?.en ?? [];
}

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
    <button class="language-switcher__trigger" type="button" aria-controls="language-options" aria-expanded="false" aria-label="${label}: ${names[currentLang]}">
      <span class="language-switcher__flag">${languageFlagMarkup(currentLang)}</span>
      <span class="language-switcher__label">${languageLabelMap[currentLang] || String(currentLang).toUpperCase()}</span>
    </button>
    <div class="language-switcher__menu" id="language-options" inert>
      ${getSupportedLanguages()
        .map(
          (lang) => `
            <button class="language-switcher__option${lang === currentLang ? " is-active" : ""}" type="button" lang="${lang}" data-lang-option="${lang}" aria-label="${names[lang]}" aria-current="${lang === currentLang}">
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
  return readPreview() ? "/dashboard.html" : "/access.html";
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

function linkedinIconMarkup() {
  return `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M6.4 8.8V18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M11.2 12.6V18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M11.2 14.2C11.2 11.7 12.8 10.7 14.4 10.7C16.5 10.7 17.6 12 17.6 14.6V18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="6.35" cy="5.8" r="1.05" fill="currentColor"/>
    </svg>
  `;
}

function instagramIconMarkup() {
  return `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4.7" y="4.7" width="14.6" height="14.6" rx="4" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="12" cy="12" r="3.4" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="16.8" cy="7.2" r="0.95" fill="currentColor"/>
    </svg>
  `;
}

function scholarIconMarkup() {
  return `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M3.5 9.2L12 4L20.5 9.2L12 14.4L3.5 9.2Z" fill="currentColor"/>
      <path d="M7.1 11.2V15.4C7.1 16.7 9.3 18.2 12 18.2C14.7 18.2 16.9 16.7 16.9 15.4V11.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M20.5 9.2V15.1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  `;
}

function wechatIconMarkup() {
  return `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M9.3 6.2C5.9 6.2 3.2 8.5 3.2 11.4C3.2 13.1 4.1 14.6 5.7 15.6L5 18.1L7.8 16.7C8.3 16.8 8.8 16.9 9.3 16.9C12.7 16.9 15.4 14.6 15.4 11.7C15.4 8.8 12.7 6.2 9.3 6.2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M14.9 10.5C17.8 10.5 20.2 12.4 20.2 14.9C20.2 16.4 19.4 17.7 18.1 18.5L18.6 20.6L16.2 19.4C15.8 19.5 15.3 19.6 14.9 19.6C12 19.6 9.6 17.7 9.6 15.2C9.6 12.7 12 10.5 14.9 10.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="7.2" cy="10.9" r="0.9" fill="currentColor"/>
      <circle cx="11.2" cy="10.9" r="0.9" fill="currentColor"/>
      <circle cx="13.4" cy="14.7" r="0.85" fill="currentColor"/>
      <circle cx="16.8" cy="14.7" r="0.85" fill="currentColor"/>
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
        href: `/${key}.html#${key}-${id}`, label
      })),
      ...pages.map(page => ({ href: `/${page}.html`, label: locale.nav[page] }))
    ]
  }));
}

function buildHeaderMenuLinkMarkup(locale, menu, currentPage) {
  const { key, pages, items } = menu;
  const current = currentPage === key;
  return `
    <li class="site-nav__item site-nav__item--has-menu${current || pages.includes(currentPage) ? " is-current" : ""}">
      <a class="site-nav__link" href="/${key}.html" ${current ? 'aria-current="page"' : ""}>
        ${locale.nav[key]}
      </a>
      <button class="site-nav__expand" type="button" aria-controls="nav-${key}" aria-expanded="false" aria-label="${locale.nav[key]} · ${locale.nav.menu}">
        <span>${locale.nav[key]}</span><span class="site-nav__caret" aria-hidden="true">▾</span>
      </button>
      <div class="site-nav__dropdown" id="nav-${key}" inert>
        <div class="site-nav__dropdown-inner">
          <a class="site-nav__dropdown-overview" href="/${key}.html">
            <span class="site-nav__dropdown-kicker">${locale[key].hero.title}</span>
          </a>
          <div class="site-nav__dropdown-list">
            ${items.map(item => `
              <a class="site-nav__dropdown-link" href="${item.href}" ${item.href === `/${currentPage}.html` ? 'aria-current="page"' : ""}>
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
      <a class="brand" href="/index.html" aria-label="3H Lab">
        ${brandMarkup()}
      </a>
      <nav class="site-nav" id="primary-nav" aria-label="${locale.nav.menu}">
        <div class="site-nav__tools">
          <a href="/search.html">${searchIconMarkup()}${locale.nav.search}</a>
          <a data-preview-link href="${previewHref()}">${accessIconMarkup()}${locale.nav.access}</a>
        </div>
        <ul class="site-nav__list">
          ${navMenus.map(menu => buildHeaderMenuLinkMarkup(locale, menu, currentPage)).join("")}
        </ul>
      </nav>
      <div class="header-actions">
        <div data-language-switcher></div>
        <a class="access-icon access-icon--search" href="/search.html" aria-label="${translate(locale, "nav.search")}">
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

function renderFooter(locale) {
  const target = document.querySelector("[data-site-footer]");
  if (!target) return;
  const { title: footerTitle, summary: footerSummary, axes } = locale.footer.cta;
  const axisGroups = buildHeaderMenus(locale);
  const currentYear = new Date().getFullYear();
  const copyrightYears = currentYear > 2025 ? `2025 - ${currentYear}` : "2025";
  target.className = "site-footer";
  target.innerHTML = `
    <div class="footer-portal">
      <div class="footer-portal__content">
        <h2 class="footer-portal__title">${footerTitle}</h2>
        <p class="footer-portal__summary">${footerSummary}</p>
        <div class="footer-portal__actions">
          <a class="button button--light" href="/tracks.html">${locale.nav.tracks}</a>
          <a class="button button--ghost-light" href="/library.html">${locale.nav.library}</a>
          <a class="button button--ghost-light" href="/publications.html">${translate(locale, "nav.publications")}</a>
        </div>
      </div>
      <div class="footer-portal__visual" aria-hidden="true">
        <svg class="footer-portal__scene" viewBox="0 0 560 320" preserveAspectRatio="xMidYMid meet" role="img" focusable="false">
          <defs>
            <linearGradient id="footerMountainMain" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#173eb5" />
              <stop offset="52%" stop-color="#0b2b92" />
              <stop offset="100%" stop-color="#06185f" />
            </linearGradient>
            <linearGradient id="footerMountainLight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#2c66e7" />
              <stop offset="100%" stop-color="#12389f" />
            </linearGradient>
            <linearGradient id="footerMountainIce" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#74a4ff" />
              <stop offset="100%" stop-color="#1c4eca" />
            </linearGradient>
            <linearGradient id="footerMountainShade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#0d2d93" />
              <stop offset="100%" stop-color="#031052" />
            </linearGradient>
            <filter id="footerSceneSoftGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path d="M38 320 C85 276 125 238 166 207 C209 174 242 150 279 139 C235 209 211 263 193 320 Z" fill="#0a2d91" opacity="0.42" />
          <path d="M96 320 C142 268 180 224 224 171 C266 120 312 70 353 30 C391 103 430 164 480 226 C507 260 534 292 560 320 Z" fill="url(#footerMountainMain)" />
          <path d="M353 30 C323 104 288 165 244 222 L178 320 L96 320 C179 246 243 165 304 88 Z" fill="url(#footerMountainLight)" opacity="0.78" />
          <path d="M353 30 C373 94 394 157 433 216 L492 320 L560 320 C509 284 469 229 431 167 C400 118 377 75 353 30 Z" fill="url(#footerMountainShade)" opacity="0.84" />
          <path d="M304 88 C321 98 340 122 358 150 C334 138 309 134 284 143 C288 124 296 104 304 88 Z" fill="url(#footerMountainIce)" opacity="0.48" />
          <path d="M322 118 C345 145 363 170 379 202 C349 183 321 179 293 188 C302 161 311 138 322 118 Z" fill="#2b61dc" opacity="0.44" />
          <path d="M330 68 C345 86 360 105 374 132 C354 120 338 116 322 118 C323 101 326 83 330 68 Z" fill="#6f9dff" opacity="0.28" />
          <path d="M279 139 C294 129 309 122 322 118 C304 154 292 188 287 221 C272 200 261 183 256 170 Z" fill="#1748b8" opacity="0.45" />
          <path d="M244 222 C284 191 329 179 371 194 C339 220 318 263 300 320 L178 320 Z" fill="#0d3ca5" opacity="0.82" />
          <path d="M371 194 C408 222 444 263 492 320 L300 320 C318 263 339 220 371 194 Z" fill="#061b73" opacity="0.86" />
          <path d="M168 320 C194 264 219 217 256 170 C247 213 248 263 266 320 Z" fill="#164cc1" opacity="0.48" />
          <path d="M256 170 C276 146 291 119 304 88 C294 142 299 180 320 217 C294 199 274 185 256 170 Z" fill="#3e73e6" opacity="0.36" />
          <path d="M225 247 C258 225 289 214 320 217 C295 245 281 282 266 320 L202 320 Z" fill="#0b2b91" opacity="0.42" />
          <path d="M320 217 C352 223 381 247 416 320 L300 320 C306 281 313 246 320 217 Z" fill="#08226f" opacity="0.46" />
          <path d="M398 151 C431 190 456 240 492 320 L416 320 C408 260 402 203 398 151 Z" fill="#07145e" opacity="0.48" />
          <path d="M433 216 C465 244 503 281 560 320 L492 320 C470 279 450 244 433 216 Z" fill="#09217e" opacity="0.58" />
          <path d="M49 320 C96 281 145 239 190 199 C220 172 248 149 279 139 C242 202 211 263 185 320 Z" fill="#0b329c" opacity="0.6" />
          <path d="M190 199 C212 187 235 178 256 170 C228 208 205 258 185 320 L135 320 C151 273 168 233 190 199 Z" fill="#1e55cc" opacity="0.34" />
          <path d="M353 30 C344 55 335 79 326 102" fill="none" stroke="rgba(124, 164, 255, 0.34)" stroke-width="3" stroke-linecap="round" />
          <path d="M256 170 C284 180 314 189 371 194" fill="none" stroke="rgba(113, 153, 255, 0.2)" stroke-width="2.4" stroke-linecap="round" />
          <path d="M287 221 C306 210 331 203 371 194" fill="none" stroke="rgba(116, 156, 255, 0.18)" stroke-width="2.1" stroke-linecap="round" />
          <path d="M178 320 C207 284 228 253 244 222" fill="none" stroke="rgba(112, 158, 255, 0.24)" stroke-width="2.2" stroke-linecap="round" />
          <path d="M102 252 C122 229 141 226 160 204 C181 179 205 174 232 154 C256 141 268 127 289 110 C311 91 321 67 340 45 C346 39 350 34 353 30" class="footer-portal__scene-route-shadow" />
          <path d="M102 252 C122 229 141 226 160 204 C181 179 205 174 232 154 C256 141 268 127 289 110 C311 91 321 67 340 45 C346 39 350 34 353 30" class="footer-portal__scene-route" />
          <circle cx="160" cy="204" r="4.1" class="footer-portal__scene-waypoint" />
          <circle cx="289" cy="110" r="4.1" class="footer-portal__scene-waypoint" />
          <circle cx="102" cy="252" r="6.5" class="footer-portal__scene-dot" />
          <circle cx="232" cy="154" r="6.5" class="footer-portal__scene-dot" />
          <line x1="353" y1="30" x2="353" y2="4" class="footer-portal__scene-flagpole" />
          <path d="M353 4 L391 13 L353 25 Z" class="footer-portal__scene-flag" />
          <circle cx="353" cy="30" r="6.5" class="footer-portal__scene-dot" />
          <g class="footer-portal__scene-label footer-portal__scene-label--history">
            <text x="28" y="219">${axes[0]}</text>
            <text x="28" y="237" class="footer-portal__scene-label-en">HISTORY</text>
          </g>
          <g class="footer-portal__scene-label footer-portal__scene-label--hedge">
            <text x="190" y="106">${axes[1]}</text>
            <text x="190" y="124" class="footer-portal__scene-label-en">HEDGE</text>
          </g>
          <g class="footer-portal__scene-label footer-portal__scene-label--horizon">
            <text x="382" y="66">${axes[2]}</text>
            <text x="382" y="84" class="footer-portal__scene-label-en">HORIZON</text>
          </g>
        </svg>
      </div>
    </div>
    <div class="footer-dock">
      <div class="footer-dock__inner">
        <a class="footer-dock__brand" href="/index.html">${brandMarkup()}</a>
        <nav class="footer-dock__nav" aria-label="Footer">
          ${axisGroups
            .map((group, i) => `<a href="/${group.key}.html"><span>${axes[i]}</span><small>${group.key.toUpperCase()}</small></a>`)
            .join("")}
          <a href="/about.html"><span>${translate(locale, "nav.about")}</span><small>ABOUT</small></a>
          <a data-preview-link href="${previewHref()}"><span>${locale.nav.access}</span><small>PREVIEW</small></a>
        </nav>
        <div class="footer-dock__meta">
          <span>© ${copyrightYears} 3H Lab.</span>
        </div>
      </div>
    </div>
  `;
}

function initFooterScene() {
  const footer = document.querySelector(".site-footer");
  if (!footer) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          footer.classList.add("is-awake");
        } else {
          footer.classList.remove("is-awake");
        }
      });
    },
    { threshold: 0.22 }
  );
  observer.observe(footer);
}

function renderFramework(locale) {
  const target = document.querySelector('[data-render="home-tracks"]');
  if (!target) return;
  const items = translate(locale, "home.framework.items", []);
  target.innerHTML = items
    .map(
      (item, idx) => `
        <article class="track-strip">
          <div class="track-strip__index">${String(idx + 1).padStart(2, "0")}</div>
          <div>
            <h3>${item.title}</h3>
            <p>${item.text}</p>
          </div>
          <a class="button button--ghost" href="${item.href}">→</a>
        </article>
      `
    )
    .join("");
}

function renderHomeSpotlight(locale) {
  const target = document.querySelector('[data-render="spotlight"]');
  if (!target) return;
  const spotlight = translate(locale, "home.spotlight", null);
  const items = spotlight?.items ?? [];
  if (!spotlight || !items.length) return;
  const renderDetail = (item) => `
    <div class="spotlight-stage__detail-bar">
      <span class="spotlight-stage__detail-label">${spotlight.detailLabel ?? "Future significance"}</span>
      <p class="spotlight-stage__detail-text">${item.detail ?? ""}</p>
    </div>
  `;

  target.innerHTML = `
    <article class="spotlight-stage__intro">
      <p class="eyebrow">${spotlight.eyebrow ?? ""}</p>
      <p class="spotlight-stage__summary">${spotlight.summary ?? ""}</p>
    </article>
    <div class="spotlight-stage__grid">
      ${items
        .map((item, index) => {
          const media = getSpotlightMediaConfig(item.key || "");
          return `
            <article class="spotlight-card spotlight-card--${item.key || `theme-${index + 1}`}${index === 0 ? " is-active" : ""}" data-spotlight-key="${item.key || `theme-${index + 1}`}" tabindex="0" role="button" aria-pressed="${index === 0 ? "true" : "false"}">
              <div class="spotlight-card__media" aria-hidden="true" data-image="${media.src}" style="--spotlight-position:${media.position};"></div>
              <div class="spotlight-card__overlay"></div>
              <div class="spotlight-card__content">
                <h3>${item.title}</h3>
              </div>
              <div class="spotlight-card__icon spotlight-card__icon--${item.key || `theme-${index + 1}`}" aria-hidden="true">
                ${renderSpotlightIconSvg(item.key)}
              </div>
            </article>
          `;
        })
        .join("")}
      <div class="spotlight-stage__detail" data-spotlight-detail aria-live="polite">
        ${renderDetail(items[0])}
      </div>
    </div>
  `;

  const detailRoot = target.querySelector("[data-spotlight-detail]");
  const images = new IntersectionObserver(entries => {
    for (const { target: node, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      node.style.setProperty("--spotlight-image", `url("${node.dataset.image}")`);
      images.unobserve(node);
    }
  }, { rootMargin: "240px" });
  target.querySelectorAll("[data-image]").forEach(node => images.observe(node));
  const cards = Array.from(target.querySelectorAll("[data-spotlight-key]"));
  const narrow = matchMedia("(max-width: 720px)");
  function placeDetail() {
    const active = target.querySelector(".spotlight-card.is-active");
    if (narrow.matches) active.after(detailRoot);
    else cards.at(-1).after(detailRoot);
  }
  narrow.addEventListener("change", placeDetail);
  placeDetail();
  const activateCard = (key) => {
    const activeItem = items.find((item) => (item.key || "") === key) ?? items[0];
    cards.forEach((card) => {
      const isActive = card.dataset.spotlightKey === (activeItem.key || "");
      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
    if (detailRoot) {
      placeDetail();
      detailRoot.innerHTML = renderDetail(activeItem);
    }
  };

  cards.forEach((card) => {
    card.addEventListener("click", () => activateCard(card.dataset.spotlightKey));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activateCard(card.dataset.spotlightKey);
      }
    });
  });
}

function renderSdgPost(locale, currentLang = "en") {
  const target = document.querySelector('[data-render="sdg-post"]');
  if (!target) return;

  const localeKey = ["zh", "en", "fr", "de"].includes(currentLang) ? currentLang : "zh";
  const ui = locale.sdg;
  const number = Number(document.body.dataset.sdgId);
  const item = HOME_SDG_ITEMS[number - 1];
  const title = item[localeKey];
  const { question, metric, method } = ui.questions[number];
  const links = HOME_SDG_ITEMS.map(goal => `
    <a href="${goal.href}" aria-label="${goal.id} · ${goal[localeKey]}"
       ${goal === item ? 'aria-current="page"' : ""}>${goal.id}</a>`).join("");

  document.title = `${title} | 3H Lab`;

  target.innerHTML = `
    <section class="sdg-post__hero">
      <div class="container">
        <div class="sdg-post__hero-grid">
        <div class="sdg-post__hero-copy">
          <div class="sdg-post__goal">
            <span class="sdg-post__goal-code">SDG ${item.id}</span>
            <img class="sdg-post__goal-logo" src="/assets/img/sdg_logo/sdg${number}.png" alt="" width="80" height="80" />
          </div>
          <h1 class="sdg-post__title">${title}</h1>
          <p class="sdg-post__subtitle">${question}</p>
          </div>
        </div>
      </div>
    </section>
    <section class="section section--compact container sdg-research">
      <div class="sdg-post__body">
        <article class="sdg-post__story">
          <h2>${ui.topic}</h2>
          <p class="sdg-post__lead">${ui.note}</p>
          <div class="sdg-post__sections">
            ${[[ui.measure, metric], [ui.limits, method]].map(([label, text], index) => `
              <div class="sdg-post__section-row">
                <span class="sdg-post__section-index">0${index + 1}</span>
                <div><h3>${label}</h3><p>${text}</p></div>
              </div>`).join("")}
          </div>
        </article>
        <aside class="sdg-post__aside">
          <a class="research-link" href="https://sdgs.un.org/goals/goal${number}">${ui.source} · SDG ${number}</a>
          <a class="research-link" href="${item.pillarHref}">${ui.related} · ${item.pillarHref.slice(1,-5).toUpperCase()}</a>
          <nav aria-label="${ui.all}">
            <h2>${ui.all}</h2>
            <div class="sdg-index">${links}</div>
          </nav>
        </aside>
      </div>
    </section>
  `;
}

function renderFocus(locale) {
  const target = document.querySelector('[data-render="focus-pillars"]');
  if (!target) return;
  const items = translate(locale, "home.focus.items", []);
  target.innerHTML = items
    .map(
      (item, index) => `
        <a class="focus-element" href="/${item.route}.html">
          <div class="focus-element__tile">
            <span class="focus-element__index">${item.number || String(index + 1).padStart(2, "0")}</span>
            <span class="focus-element__symbol focus-element__symbol--${String(item.symbol || item.title).toLowerCase()}">
              ${renderFocusSymbolSvg(item.symbol || item.title, index)}
            </span>
            <span class="focus-element__name">${formatTitleCaseWord(item.title)}</span>
          </div>
          <p class="focus-element__text">${item.text}</p>
        </a>
      `
    )
    .join("");
}

function renderFocusSymbolSvg(symbol, index) {
  const gradientId = `focus-symbol-gradient-${index}`;
  return `
    <svg class="focus-element__symbol-svg" viewBox="0 0 180 120" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${gradientId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1fd0d0"></stop>
          <stop offset="58%" stop-color="#2536d8"></stop>
          <stop offset="100%" stop-color="#4a67ff"></stop>
        </linearGradient>
      </defs>
      <text class="focus-element__symbol-text focus-element__symbol-text--gradient" x="0" y="88" fill="url(#${gradientId})">${symbol}</text>
      <text class="focus-element__symbol-text focus-element__symbol-text--hover" x="0" y="88">${symbol}</text>
    </svg>
  `;
}

function formatTitleCaseWord(value) {
  const text = String(value || "");
  if (!text) return "";
  return text.toUpperCase();
}

function renderSpotlightIconSvg(key) {
  const icons = {
    renewable: `
      <svg viewBox="0 0 96 96" aria-hidden="true" focusable="false">
        <circle cx="48" cy="48" r="12" />
        <path d="M48 16v12" />
        <path d="M48 68v12" />
        <path d="M16 48h12" />
        <path d="M68 48h12" />
        <path d="M25.5 25.5 34 34" />
        <path d="M62 62l8.5 8.5" />
        <path d="M70.5 25.5 62 34" />
        <path d="M34 62l-8.5 8.5" />
      </svg>
    `,
    critical: `
      <svg viewBox="0 0 96 96" aria-hidden="true" focusable="false">
        <path d="M48 16 72 34 62 72 34 72 24 34Z" />
        <path d="M48 16v56" />
        <path d="M24 34h48" />
        <path d="M34 72 48 34 62 72" />
      </svg>
    `,
    circular: `
      <svg viewBox="0 0 96 96" aria-hidden="true" focusable="false">
        <path d="M48 18c9 0 17 3 22 9" />
        <path d="M70 27v-9l9 6" />

        <path d="M76 48c0 9-3 17-9 22" />
        <path d="M69 70h9l-6 9" />

        <path d="M48 78c-9 0-17-3-22-9" />
        <path d="M26 69v9l-9-6" />

        <path d="M21 48c0-9 3-17 9-22" />
        <path d="M27 26h-9l6-9" />

        <path d="M30 26 42 34" />
        <path d="M66 30 58 42" />
        <path d="M54 66 42 58" />
      </svg>
    `,
    embodied: `
      <svg viewBox="0 0 96 96" aria-hidden="true" focusable="false">
        <rect x="34" y="18" width="28" height="24" rx="8" />
        <path d="M48 42v16" />
        <path d="M34 30h-8" />
        <path d="M70 30h-8" />
        <path d="M36 58c5-4 9-6 12-6s7 2 12 6" />
        <path d="M30 76c5-10 11-15 18-15s13 5 18 15" />
      </svg>
    `,
    genai: `
      <svg viewBox="0 0 96 96" aria-hidden="true" focusable="false">
        <rect x="32" y="30" width="32" height="32" rx="6" />
        <path d="M40 40h16" />
        <path d="M40 48h8" />
        <path d="M52 48h4" />
        <path d="M40 56h16" />
        <path d="M32 40H22" />
        <path d="M32 52H18" />
        <path d="M64 40h10" />
        <path d="M64 52h14" />
        <path d="M44 30V20" />
        <path d="M56 30V16" />
        <path d="M44 62v10" />
        <path d="M56 62v14" />
        <circle cx="18" cy="52" r="3" />
        <circle cx="78" cy="52" r="3" />
        <circle cx="56" cy="16" r="3" />
      </svg>
    `,
    lowalt: `
      <svg viewBox="0 0 96 96" aria-hidden="true" focusable="false">
        <rect x="38" y="40" width="20" height="12" rx="4" />
        <path d="M28 38h40" />
        <path d="M32 30l8 8" />
        <path d="M64 30l-8 8" />
        <path d="M32 60l8-8" />
        <path d="M64 60l-8-8" />
        <circle cx="30" cy="30" r="6" />
        <circle cx="66" cy="30" r="6" />
        <circle cx="30" cy="66" r="6" />
        <circle cx="66" cy="66" r="6" />
      </svg>
    `
  };
  return icons[key] ?? icons.genai;
}

function getSpotlightMediaConfig(key) {
  const config = {
    renewable: { src: "/assets/img/key_area/renewable-640.webp", position: "center 54%" },
    critical: { src: "/assets/img/key_area/minerals-640.webp", position: "center 46%" },
    circular: { src: "/assets/img/key_area/circular-640.webp", position: "center 48%" },
    embodied: { src: "/assets/img/key_area/embodied-640.webp", position: "center 40%" },
    genai: { src: "/assets/img/key_area/genai-640.webp", position: "center 42%" },
    lowalt: { src: "/assets/img/key_area/evtol-640.webp", position: "center 36%" }
  };
  return config[key] ?? config.genai;
}

function renderHomeTracks(data, currentLang) {
  const target = document.querySelector('[data-render="home-tracks"]');
  if (!target) return;
  target.innerHTML = data.tracks
    .slice(0, 6)
    .map(
      (track) => `
        <article class="track-strip">
          <div class="track-strip__index">${String(track.order).padStart(2, "0")}</div>
          <div>
            <h3>${textFor(track, currentLang, "title")}</h3>
            <p>${textFor(track, currentLang, "summary")}</p>
            <div class="track-strip__meta">
              ${listFor(track, currentLang, "keywords").map((word) => `<span class="chip">${word}</span>`).join("")}
            </div>
          </div>
          <a class="button button--ghost" href="/tracks.html">→</a>
        </article>
      `
    )
    .join("");
}

function renderPathway(locale) {
  const target = document.querySelector('[data-render="pathway"]');
  if (!target) return;
  target.innerHTML = researchPath(locale.history.founder).map(({ key, years, title }) => `
    <li><a href="/history.html#path-${key}">
      <span>${years}</span>
      <strong>${title}</strong>
    </a></li>`).join("");
}

function renderCollaboration(locale) {
  const target = document.querySelector('[data-render="collaboration"]');
  if (!target) return;

  const stats = translate(locale, "home.collaboration.stats", []);
  const cells = [
    { type: "stat", item: stats[0], offset: true },
    { type: "stat", item: stats[1], offset: true },
    { type: "logo", slot: 0 },
    { type: "stat", item: stats[2], offset: true },
    { type: "logo", slot: 1 },
    { type: "logo", slot: 2 },
    { type: "logo", slot: 3 },
    { type: "logo", slot: 4 },
    { type: "logo", slot: 5 }
  ].filter((cell) => cell.type === "logo" || cell.item);

  target.innerHTML = `
    ${cells
      .map((cell) =>
        cell.type === "stat"
          ? `
          <a class="collaboration-cell${cell.offset ? " collaboration-cell--offset" : ""}" href="${cell.item.href}">
            <div class="metric-number">${cell.item.value}</div>
            <h3>${cell.item.label}</h3>
            <p>${cell.item.text}</p>
          </a>
        `
          : `
          <article class="collaboration-cell collaboration-cell--logo">
            <div class="collaboration-logo-stack" data-logo-slot="${cell.slot}">
              <img class="collaboration-logo-image" alt="" loading="lazy" decoding="async" />
            </div>
          </article>
        `
      )
      .join("")}
  `;
}

function shuffleArray(items) {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }
  return next;
}

function initCollaborationLogoRotation() {
  const orgLogos = DEFAULT_ORG_LOGOS;
  const slots = Array.from(document.querySelectorAll("[data-logo-slot]"));
  const SHAPE_CLASSES = ["is-logo-square", "is-logo-wide", "is-logo-ultra-wide", "is-logo-portrait"];
  const currentBySlot = new Array(slots.length).fill(null);
  const lastUpdatedAt = new Array(slots.length).fill(0);

  const applyLogoToImage = (image, logo) => {
    image.src = logo.src;
    image.alt = logo.alt;
    image.classList.remove(...SHAPE_CLASSES);
    if (logo.shape === "square") image.classList.add("is-logo-square");
    if (logo.shape === "wide") image.classList.add("is-logo-wide");
    if (logo.shape === "ultra-wide") image.classList.add("is-logo-ultra-wide");
    if (logo.shape === "portrait") image.classList.add("is-logo-portrait");
    image.classList.add("is-visible");
  };

  const pickNextLogo = (slotIndex) => {
    const occupied = new Set(
      currentBySlot
        .map((logo, index) => (index === slotIndex ? null : logo?.src ?? null))
        .filter(Boolean)
    );
    const current = currentBySlot[slotIndex];
    const candidates = shuffleArray(orgLogos).filter((logo) => !occupied.has(logo.src) && logo.src !== current?.src);
    if (candidates.length) return candidates[0];
    const fallback = shuffleArray(orgLogos).filter((logo) => !occupied.has(logo.src));
    return fallback[0] ?? current ?? orgLogos[0];
  };

  const updateSlot = (slotIndex) => {
    const slot = slots[slotIndex];
    const image = slot?.querySelector(".collaboration-logo-image");
    if (!slot || !image) return;

    const nextLogo = pickNextLogo(slotIndex);
    image.classList.remove("is-visible");
    window.setTimeout(() => {
      currentBySlot[slotIndex] = nextLogo;
      lastUpdatedAt[slotIndex] = Date.now();
      applyLogoToImage(image, nextLogo);
    }, 460);
  };

  let timer;
  const schedule = () => {
    timer = setTimeout(() => {
      const now = Date.now();
      const available = slots.map((_, i) => i).filter(i => now - lastUpdatedAt[i] > 4800);
      if (available.length) updateSlot(available[Math.floor(Math.random() * available.length)]);
      schedule();
    }, 3200);
  };

  const initialSelection = shuffleArray(orgLogos).slice(0, slots.length);
  slots.forEach((slot, index) => {
    const image = slot.querySelector(".collaboration-logo-image");
    const logo = initialSelection[index];
    if (!image || !logo) return;
    currentBySlot[index] = logo;
    lastUpdatedAt[index] = Date.now() - (slots.length - index) * 350;
    applyLogoToImage(image, logo);
  });

  return visible => {
    clearTimeout(timer);
    if (visible) schedule();
  };
}

async function initCobeGlobe(labels, motion) {
  const canvas = document.querySelector("[data-cobe-globe]");
  const stage = canvas.closest(".globe-stage");
  const cityListRoot = document.querySelector("[data-cobe-city-list]");
  const places = document.querySelector("[data-city-names]");
  try {
    const { default: createGlobe } = await import("https://esm.sh/cobe?bundle");
    let phi = 4.25;
    let globe = null;
    let animationFrame = null;
    let resizeObserver = null;
    const theta = 0.68;
    let activeLegendGroup = null;
    const legendGroups = [
      { key: "study", label: labels.study, color: [1, 0.76, 0.48] },
      { key: "events", label: labels.events, color: [0.62, 0.95, 1] }
    ];
    const cities = [
      { group: "study", location: [39.9042, 116.4074] },
      { group: "study", location: [48.1351, 11.582] },
      { group: "study", location: [48.1173, -1.6778] },
      { group: "study", location: [47.3769, 8.5417] },
      { group: "events", location: [50.7374, 7.0982] },
      { group: "events", location: [51.752, -1.2577] },
      { group: "events", location: [46.2044, 6.1432] }
    ];

    const setLegendState = () => {
      if (!cityListRoot) return;
      places.textContent = legendGroups.filter(group => !activeLegendGroup || group.key === activeLegendGroup)
        .map(group => labels[group.key + "Cities"]).join(" · ");
      cityListRoot.querySelectorAll("[data-legend-group]").forEach((node) => {
        const isActive = node.dataset.legendGroup === activeLegendGroup;
        node.classList.toggle("is-active", isActive);
        node.setAttribute("aria-pressed", isActive ? "true" : "false");
      });
    };

    const renderLegend = () => {
      if (!cityListRoot) return;
      cityListRoot.innerHTML = legendGroups
        .map(
          (group) => `
            <button type="button" class="collaboration-city-chip collaboration-city-chip--${group.key}" data-legend-group="${group.key}" aria-pressed="false">
              <span class="collaboration-city-chip__dot"></span>
              ${group.label}
            </button>
          `
        )
        .join("");
      cityListRoot.querySelectorAll("[data-legend-group]").forEach((button) => {
        button.addEventListener("click", () => {
          const nextGroup = button.dataset.legendGroup;
          activeLegendGroup = activeLegendGroup === nextGroup ? null : nextGroup;
          phi = 4.25;
          setLegendState();
          buildGlobe();
        });
      });
      setLegendState();
    };

    const size = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.45);
      return Math.round(canvas.offsetWidth * pixelRatio);
    };

    const animate = () => {
      if (!globe || !motion.enabled) return;
      phi += 0.0032;
      globe.update({ phi });
      animationFrame = window.requestAnimationFrame(animate);
    };

    const buildGlobe = () => {
      const dimension = size();
      if (!dimension) return;
      canvas.width = dimension;
      canvas.height = dimension;
      globe?.destroy?.();
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      const visibleCities = activeLegendGroup ? cities.filter(city => city.group === activeLegendGroup) : cities;
      globe = createGlobe(canvas, {
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 1.45),
        width: dimension,
        height: dimension,
        phi,
        theta,
        dark: 0.72,
        diffuse: 1.22,
        scale: 1.06,
        mapSamples: 14000,
        mapBrightness: 5.1,
        mapBaseBrightness: 0.34,
        baseColor: [0.22, 0.3, 0.76],
        markerColor: [0.86, 0.9, 0.96],
        glowColor: [0.18, 0.28, 0.72],
        offset: [0, 0],
        opacity: 1,
        context: {
          alpha: true,
          antialias: true
        },
        markers: visibleCities.map((city) => {
          const color = legendGroups.find((group) => group.key === city.group)?.color ?? [0.86, 0.9, 0.96];
          return {
            location: city.location,
            size: 0.032,
            color
          };
        }),
        markerElevation: 0.015
      });
      animate();
    };

    buildGlobe();
    if (!globe) throw new Error("WebGL");
    renderLegend();
    motion.refresh = () => {
      cancelAnimationFrame(animationFrame);
      animate();
    };
    resizeObserver = new ResizeObserver(() => {
      if (canvas.width !== size()) buildGlobe();
    });
    resizeObserver.observe(canvas);
    window.addEventListener("pagehide", event => {
      if (event.persisted) return;
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      globe.destroy();
    });
  } catch {
    // 外部模块或图形加速不可用时，保留文字地点列表。
    stage.hidden = true;
    cityListRoot.hidden = true;
  }
}

function initDeferredHomeCollaboration(labels) {
  const section = document.querySelector(".collaboration-layout");
  if (!section) return;
  section.querySelector("[data-city-names]").textContent = labels.studyCities + " · " + labels.eventsCities;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const motion = { enabled: false };
  let rotate;
  let visible = false;
  function refresh() {
    motion.enabled = visible && !document.hidden && !reduced.matches;
    rotate?.(motion.enabled);
    motion.refresh?.();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !rotate) {
      rotate = initCollaborationLogoRotation();
      initCobeGlobe(labels, motion);
    }
    refresh();
  });
  observer.observe(section);
  document.addEventListener("visibilitychange", refresh);
  reduced.addEventListener("change", refresh);
}

const researchPaths = {
  "hedge-hydrogen": "/horizon.html#horizon-future",
  "hedge-market": "/horizon.html#horizon-sustainability",
  "hedge-vc": "/publications.html?collection=fuel-cell-water",
  "hedge-ai": "/team.html",
  "hedge-transfer": "/history.html#history-transfer",
  "horizon-diplomacy": "/sdg/17.html",
  "horizon-thinktank": "/hedge.html#hedge-hydrogen",
  "horizon-sustainability": "/sdg/6.html",
  "horizon-future": "/sdg/7.html"
};

function renderResearchBriefs(page, locale) {
  const target = document.querySelector(`[data-render="${page}-sections"]`);
  if (!target) return;
  const { sections, meta, nav } = translate(locale, page);
  target.innerHTML = sections.map((item, index) => `
    <article class="research-brief" id="${item.anchor}">
      <header>
        <p class="research-brief__topic">${String(index + 1).padStart(2, "0")} / ${nav[item.anchor.split("-")[1]]}</p>
        <h2>${item.title}</h2>
      </header>
      <div>
        <p>${item.text}</p>
        <ul>${item.points.map(point => `<li>${point}</li>`).join("")}</ul>
      </div>
      <aside>
        <strong>${meta}</strong>
        <p>${item.detail}</p>
        <a class="research-link" href="${researchPaths[item.anchor]}">${item.next}</a>
      </aside>
      ${item.anchor === "hedge-hydrogen" ? `
        <figure class="energy-diagram">
          <a href="/assets/img/research-overview.png">
            <img src="/assets/img/research-overview.png" width="1137" height="783" alt="${locale.hedge.diagramLabel}" loading="lazy" decoding="async">
          </a>
          <figcaption>${locale.hedge.diagram} <a class="research-link" href="/assets/img/research-overview.png">${locale.hedge.diagramLabel}</a></figcaption>
        </figure>` : ""}
    </article>
  `).join("");
}

function renderHeritage(locale, data, currentLang) {
  const founderProfile = document.querySelector('[data-render="history-founder-profile"]');
  if (founderProfile) {
    founderProfile.innerHTML = renderFounderProfileMarkup(locale.history.profile);
  }

  renderResearchPath(locale.history.founder);

  renderTransferCases(locale.history.cases);
  renderHistoryRecords(data, locale.history, currentLang);
}

const transferCases = [
  { key: "water", years: "2015–2016", image: "yuqiao-model.jpg", width: 1053, height: 632 },
  { key: "imaging", years: "2017–2019", image: "pefc-water.jpg", width: 544, height: 327 }
];

function renderTransferCases(copy) {
  const root = document.querySelector('[data-render="transfer-cases"]');
  if (!root) return;
  root.innerHTML = transferCases.map(({ key, years, image, width, height }) => {
    const item = copy[key];
    return `
      <article class="transfer-case" id="transfer-${key}">
        <div>
          <strong>${years}</strong>
          <h3>${item.title}</h3>
          <p>${item.text}</p>
          <div class="transfer-case__sources">
            <a class="research-link" href="https://dr.h-xu.com/en-about.html">${copy.source} · EN</a>
            ${key === "imaging" ? `<a class="research-link" href="https://www.sciencedirect.com/science/article/pii/S0378775321000422">${copy.paper}</a>` : ""}
          </div>
        </div>
        <figure>
          <a href="/assets/img/${image}"><img src="/assets/img/${image}" alt="${item.caption}" width="${width}" height="${height}" loading="lazy"></a>
          <figcaption>${item.caption}</figcaption>
        </figure>
        <ol>${item.steps.map(step => `<li>${step}</li>`).join("")}</ol>
      </article>`;
  }).join("");
}

function renderHedge(locale) {
  renderResearchBriefs("hedge", locale);
}

function renderHorizon(locale) {
  renderResearchBriefs("horizon", locale);
}

function renderEditorialList(selector, items, currentLang, count = items.length) {
  const target = document.querySelector(selector);
  if (!target) return;
  target.className = "reading-list";
  target.innerHTML = items.slice(0, count).map(item => {
    const field = key => textFor(item, currentLang, key);
    return `
      <article class="reading-entry" id="${item.id}">
        <header>
          <strong>${field("category") || field("type")}</strong>
          ${item.date ? `<time datetime="${item.date}">${item.date}</time>` : ""}
        </header>
        <div>
          <h2>${field("title")}</h2>
          <p>${field("excerpt") || field("location") || field("description")}</p>
          ${item.body ? `<p>${field("body")}</p>` : ""}
          <a class="research-link" href="${item.href}">${field("action") || field("type")}</a>
        </div>
      </article>`;
  }).join("");
}

function renderHomeNews(selector, items, currentLang, count = 3) {
  const target = document.querySelector(selector);
  if (!target) return;
  const entries = items.slice(0, count);
  const formatDateBadge = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return { day: "--", month: "---", year: "" };
    return {
      day: String(date.getUTCDate()).padStart(2, "0"),
      month: date.toLocaleString(currentLang, { month: "short", timeZone: "UTC" }).toUpperCase(),
      year: String(date.getUTCFullYear())
    };
  };

  const renderCard = (item, featured = false) => {
    const badge = formatDateBadge(item.date);
    const flag = buildRegionFlag(item.source || "UN");
    return `
      <article class="home-news-item${featured ? " home-news-item--featured" : ""}">
        <div class="home-news-item__badge">
          <div class="home-news-item__badge-date">
            <span>${badge.day}</span>
            <span>${badge.month}</span>
            <span>${badge.year}</span>
          </div>
          <div class="home-news-item__badge-flag">
            <img class="home-news-item__flag${flag.shape === "square" ? " is-square" : ""}" src="${flag.src}" alt="${flag.alt}" loading="lazy" decoding="async">
          </div>
        </div>
        <div class="home-news-item__media" aria-hidden="true"></div>
        <div class="home-news-item__content">
          <div class="home-news-item__meta">
            <span class="home-news-item__type">NEWS</span>
            <span class="home-news-item__category">${textFor(item, currentLang, "category")}</span>
          </div>
          <h3><a href="/news.html#${item.id}">${textFor(item, currentLang, "title")}</a></h3>
          ${featured ? `<p>${textFor(item, currentLang, "summary")}</p>` : ""}
        </div>
      </article>
    `;
  };

  if (!entries.length) {
    target.innerHTML = "";
    return;
  }

  target.innerHTML = `
    <div class="home-news__featured">
      ${renderCard(entries[0], true)}
    </div>
    <div class="home-news__grid">
      ${entries
        .slice(1)
        .map((item) => renderCard(item, false))
        .join("")}
    </div>
  `;
}


function renderAbout(locale) {
  const target = document.querySelector('[data-render="about-sections"]');
  if (!target) return;
  target.innerHTML = locale.about.sections.map((entry, index) => `
    <article class="reading-entry" id="${["evidence", "application", "team", "contact"][index]}">
      <header><strong>${entry.label}</strong></header>
      <div>
        <h2>${entry.title}</h2>
        <p>${entry.text}</p>
        <a class="research-link" href="${entry.href}">${entry.link}</a>
      </div>
    </article>`).join("");
}


function renderFounderProfileMarkup(profile) {
  const roleIcons = ["users", "link", "shield", "hammer"];

  return `
    <div class="team-intro team-intro--history">
      <div class="section-heading">
        <span class="section-heading__marker"></span>
        <h2>${profile.title}</h2>
      </div>
      <div class="team-founder team-founder--feature">
        <div class="team-founder__portrait">
          <div class="team-founder__portrait-copy">
            <p>3H Lab</p>
            <i></i>
            <strong>${profile.name}</strong>
            <span>${profile.role}</span>
          </div>
          <span class="team-founder__watermark" aria-hidden="true">3H</span>
          <img src="/assets/img/footer/profile-pic.png" alt="" loading="lazy" decoding="async">
        </div>
        <div class="team-founder__body">
          <div class="team-founder__capabilities">
            ${profile.fields
              .map((item, index) => `<span>${teamOrgIcon(index === 0 ? "leaf" : index === 1 ? "group" : "shield")}${item}</span>`)
              .join("")}
          </div>
          <p class="team-founder__summary">${profile.summary}</p>
          <div class="team-founder__role-grid">
            ${profile.roles
              .map(
                (item, index) => `
                  <article>
                    ${teamOrgIcon(roleIcons[index])}
                    <strong>${item.title}</strong>
                    <span>${item.text}</span>
                  </article>
                `
              )
              .join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}


function teamOrgIcon(name) {
  const icons = {
    palace: '<path d="M5 10h14M7 10V7l5-3 5 3v3M8 10v7M12 10v7M16 10v7M5 17h14" />',
    column: '<path d="M6 6h12M8 6v2h8V6M9 8v9M15 8v9M6 17h12M5 20h14" />',
    temple: '<path d="M4 9h16L12 4 4 9ZM6 10v8M10 10v8M14 10v8M18 10v8M4 18h16" />',
    pyramid: '<path d="M4 18 12 5l8 13H4ZM8 18l4-6 4 6M12 5v13" />',
    users: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.5 19c.6-3 2.3-5 4.5-5s3.9 2 4.5 5M11.5 19c.6-3 2.3-5 4.5-5s3.9 2 4.5 5" />',
    token: '<path d="m12 3 7 4v10l-7 4-7-4V7l7-4ZM8 9v6l4 2.3 4-2.3V9l-4-2.3L8 9Z" />',
    link: '<path d="M10 7 8.6 5.6a4 4 0 0 0-5.7 5.7L5 13.4a4 4 0 0 0 5.7 0M14 17l1.4 1.4a4 4 0 0 0 5.7-5.7L19 10.6a4 4 0 0 0-5.7 0M8 16l8-8" />',
    bolt: '<path d="m13 2-8 12h6l-1 8 9-13h-6l1-7Z" />',
    clock: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2" />',
    person: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 21c.8-4 3.1-6 7-6s6.2 2 7 6" />',
    home: '<path d="M4 11 12 4l8 7v9H6v-9ZM9 20v-6h6v6" />',
    shield: '<path d="M12 3 5 6v5c0 4.4 2.8 8.2 7 10 4.2-1.8 7-5.6 7-10V6l-7-3Z" />',
    group: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.5 19c.6-3 2.3-5 4.5-5s3.9 2 4.5 5M11.5 19c.6-3 2.3-5 4.5-5s3.9 2 4.5 5" />',
    leaf: '<path d="M19 4c-7 0-12 4.5-12 10.5V20M19 4c0 7-4 12-10.5 12H7M19 4 7 16" />',
    hammer: '<path d="m14 5 5 5M12 7l2-2 5 5-2 2M4 20l8-8M7 17l-3-3 7-7 3 3-7 7Z" />',
    scale: '<path d="M12 3v18M5 7h14M6 7l-3 6h6L6 7ZM18 7l-3 6h6l-3-6ZM8 21h8" />'
  };
  return `<svg class="team-org-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name] || icons.person}</svg>`;
}


function renderTracksPage(data, locale, currentLang) {
  const directory = document.querySelector('[data-render="track-map"]');
  const list = document.querySelector('[data-render="tracks-page"]');
  const routes = {
    "clean-energy-systems": "/experiments.html#psi-fuel-cell-imaging",
    "materials-to-industry": "/hedge.html#hedge-transfer",
    "science-industry-policy": "/horizon.html#horizon-thinktank",
    "digital-sustainability": "/sdg/16.html",
    "ai-for-energy-knowledge": "/experiments.html#energy-knowledge-graph",
    "global-transition-dialogues": "/talks.html"
  };
  if (!directory || !list) return;
  directory.innerHTML = data.tracks.map(track =>
    `<a href="#${track.id}">${textFor(track, currentLang, "title")}</a>`
  ).join("");
  list.innerHTML = data.tracks.map(track => `
    <article class="reading-entry" id="${track.id}">
      <header><strong>${String(track.order).padStart(2, "0")}</strong></header>
      <div>
        <h2>${textFor(track, currentLang, "title")}</h2>
        <p>${textFor(track, currentLang, "summary")}</p>
        <a class="research-link" href="${routes[track.id]}">${textFor(track, currentLang, "subtitle")}</a>
      </div>
    </article>
  `).join("");
}

function formatPublicationDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const day = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleString("en-GB", { month: "short" }).toUpperCase();
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

function renderPublicationsPage(data, locale, currentLang) {
  const target = document.querySelector('[data-render="publications-page"]');
  if (!target) return;

  const labels = translate(locale, "publications", {});
  const items = Array.isArray(data.publications) ? [...data.publications] : [];
  const keywordFrequency = items
    .flatMap((item) => splitKeywords(textFor(item, currentLang, "policy")))
    .reduce((acc, keyword) => {
      acc[keyword] = (acc[keyword] || 0) + 1;
      return acc;
    }, {});
  const policyOptions = Object.entries(keywordFrequency)
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0], currentLang === "zh" ? "zh-CN" : "en");
    })
    .slice(0, 20)
    .map(([keyword]) => keyword);
  const typeCounts = items.reduce((acc, item) => {
    const type = textFor(item, currentLang, "type");
    if (!type) return acc;
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});
  const typeOptions = Object.entries(typeCounts)
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0], currentLang === "zh" ? "zh-CN" : "en");
    })
    .map(([type]) => type);

  target.innerHTML = `
    <div class="publications-shell">
      <section class="publications-main">
        <div class="publications-toolbar">
          <label class="publications-search publications-search--catalog">
            <span class="sr-only">${labels.searchLabel ?? "Search"}</span>
            <span class="publications-search__icon" aria-hidden="true">⌕</span>
            <input type="search" placeholder="${labels.searchPlaceholder ?? "Search by keywords"}" data-publication-search aria-label="${labels.searchLabel ?? "Search"}" />
          </label>
          <div class="publications-toolbar__meta">
            <p class="publications-result-count" aria-live="polite" data-publication-count></p>
            <label class="publications-sort">
              <span>${labels.sortLabel ?? "Sort by"}</span>
              <select data-publication-sort>
                <option value="date-desc">${labels.sortDateDesc ?? "Publication date"}</option>
                <option value="date-asc">${labels.sortDateAsc ?? "Oldest first"}</option>
                <option value="title-asc">${labels.sortTitleAsc ?? "Title A-Z"}</option>
              </select>
            </label>
          </div>
        </div>
        <div class="publications-list" data-publication-list></div>
      </section>
      <aside class="publications-filter">
        <div class="publications-filter__group">
          <div class="publications-filter__head">
            <h3>${labels.typeTitle ?? "Content type"}</h3>
          </div>
          <div class="publications-type-list">
            ${typeOptions
              .map(
                (type) => `
                  <label class="publications-type-row">
                    <input type="checkbox" value="${type}" data-publication-type />
                    <span class="publications-type-row__label">${type}</span>
                    <span class="publications-type-row__count">${typeCounts[type] ?? 0}</span>
                  </label>
                `
              )
              .join("")}
          </div>
        </div>
        <div class="publications-filter__group">
          <div class="publications-filter__head">
            <h3>${labels.policyTitle ?? "Themes"}</h3>
          </div>
          <div class="publications-filter__options">
            ${policyOptions
              .map(
                (policy) => `
                  <label class="publications-check">
                    <input type="checkbox" value="${policy}" data-publication-policy />
                    <span class="publications-check__tag">${policy}</span>
                  </label>
                `
              )
              .join("")}
          </div>
        </div>
      </aside>
    </div>
  `;

  const list = target.querySelector("[data-publication-list]");
  const count = target.querySelector("[data-publication-count]");
  const search = target.querySelector("[data-publication-search]");
  const sort = target.querySelector("[data-publication-sort]");
  const policyChecks = Array.from(target.querySelectorAll("[data-publication-policy]"));
  const typeChecks = Array.from(target.querySelectorAll("[data-publication-type]"));
  const params = new URLSearchParams(location.search);
  if (search) search.value = params.get("q") || "";
  const collection = params.get("collection");
  const collectionLabel = translate(locale, "publications.water", "Water transport in fuel cells");
  if (collection === "fuel-cell-water" && search) search.value = collectionLabel;

  const makeExclusive = (inputs) => {
    inputs.forEach((input) => {
      input.addEventListener("change", () => {
        if (!input.checked) {
          renderList();
          return;
        }
        inputs.forEach((peer) => {
          if (peer !== input) peer.checked = false;
        });
        renderList();
      });
    });
  };

  const renderList = () => {
    const keyword = String(search?.value || "").trim().toLowerCase();
    const selectedPolicies = policyChecks.filter((input) => input.checked).map((input) => input.value);
    const selectedTypes = typeChecks.filter((input) => input.checked).map((input) => input.value);
    const sortValue = String(sort?.value || "date-desc");

    let filtered = items.filter((item) => {
      const title = textFor(item, currentLang, "title");
      const summary = textFor(item, currentLang, "summary");
      const policy = textFor(item, currentLang, "policy");
      const type = textFor(item, currentLang, "type");
      const category = textFor(item, currentLang, "category");
      const venue = textFor(item, currentLang, "venue");
      const authors = textFor(item, currentLang, "authors");
      const keywords = splitKeywords(policy);
      const haystack = [title, item.title.en, item.title.zh, item.collection, summary, policy, type, category, venue, authors, ...keywords].join(" ").toLowerCase();

      const matches = keyword === collectionLabel.toLowerCase()
        ? item.collection === "fuel-cell-water"
        : haystack.includes(keyword);
      if (!matches) return false;
      if (selectedPolicies.length && !selectedPolicies.some((selected) => keywords.includes(selected))) return false;
      if (selectedTypes.length && !selectedTypes.includes(type)) return false;
      return true;
    });

    filtered.sort((a, b) => {
      if (sortValue === "date-asc") return new Date(a.date) - new Date(b.date);
      if (sortValue === "title-asc") return textFor(a, currentLang, "title").localeCompare(textFor(b, currentLang, "title"));
      return new Date(b.date) - new Date(a.date);
    });

    if (count) {
      count.textContent = `${filtered.length} ${labels.resultsLabel ?? "result(s)"}`;
    }

    if (!list) return;
    list.innerHTML = filtered
      .map(
        (item) => {
          const displayDate = textFor(item, currentLang, "displayDate") || formatPublicationDate(item.date);
          const venue = textFor(item, currentLang, "venue");
          const authors = textFor(item, currentLang, "authors");
          const keywords = splitKeywords(textFor(item, currentLang, "policy"));
          const summary = textFor(item, currentLang, "summary");
          const actionHref = publicationHref(item);
          const actionLabel = textFor(item, currentLang, "linkLabel") || labels.openLink || "链接";
          const actionAttrs = actionHref !== "#" ? ' target="_blank" rel="noreferrer"' : "";
          const isCompact = !venue && !summary;
          return `
          <article class="publication-row${isCompact ? " publication-row--compact" : ""}">
            <div class="publication-row__main">
              <div class="publication-row__meta">
                <span>${displayDate}</span>
                <span class="publication-row__type">${textFor(item, currentLang, "type")}</span>
              </div>
              <h3>${textFor(item, currentLang, "title")}</h3>
              ${authors ? `<p class="publication-row__authors">${authors}</p>` : ""}
              ${venue ? `<p class="publication-row__summary publication-row__summary--venue">${venue}</p>` : ""}
              ${
                keywords.length
                  ? `<div class="publication-row__policy">${keywords
                      .map((keyword) => `<span class="chip publication-row__tag">${keyword}</span>`)
                      .join("")}</div>`
                  : ""
              }
              ${summary ? `<p class="publication-row__summary">${summary}</p>` : ""}
            </div>
            <div class="publication-row__actions">
              <a class="publication-row__pdf" href="${actionHref}"${actionAttrs}>${actionLabel}</a>
            </div>
          </article>
        `;
        }
      )
      .join("");
  };

  search?.addEventListener("input", () => {
    const url = new URL(location.href);
    url.searchParams.delete("collection");
    if (search.value) url.searchParams.set("q", search.value);
    else url.searchParams.delete("q");
    history.replaceState(history.state, "", url);
    renderList();
  });
  sort?.addEventListener("change", renderList);
  makeExclusive(policyChecks);
  makeExclusive(typeChecks);
  renderList();
}

function renderNewsPage(data, locale, currentLang) {
  const target = document.querySelector('[data-render="news-page"]');
  if (!target) return;

  const labels = translate(locale, "news", {});
  const items = Array.isArray(data.news) ? [...data.news] : [];
  const categories = [...new Set(items.map((item) => textFor(item, currentLang, "category")).filter(Boolean))];

  target.innerHTML = `
    <div class="news-shell">
      <div class="news-head">
        <div class="news-tabs" data-news-tabs>
          <button class="news-tab is-active" type="button" data-news-tab="all">${labels.allTab ?? "All"}</button>
          ${categories
            .map(
              (category) => `
                <button class="news-tab" type="button" data-news-tab="${category}">${category}</button>
              `
            )
            .join("")}
        </div>
        <p class="news-count" data-news-count></p>
      </div>
      <div class="news-list" data-news-list></div>
    </div>
  `;

  const count = target.querySelector("[data-news-count]");
  const list = target.querySelector("[data-news-list]");
  const tabs = Array.from(target.querySelectorAll("[data-news-tab]"));
  let activeCategory = "all";

  const renderList = () => {
    const filtered =
      activeCategory === "all"
        ? items
        : items.filter((item) => textFor(item, currentLang, "category") === activeCategory);

    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (count) {
      count.textContent = `${filtered.length} ${labels.resultsLabel ?? "articles"}`;
    }

    if (!list) return;
    if (!filtered.length) {
      list.innerHTML = `<p class="news-empty">${labels.empty ?? "No news available in this category yet."}</p>`;
      return;
    }

    list.innerHTML = filtered
      .map(
        (item) => `
          <article class="news-row" id="${item.id}">
            <div class="news-row__main">
              <div class="news-row__meta">
                <time datetime="${item.date}">${new Date(item.date).toLocaleDateString(currentLang, { dateStyle: "medium", timeZone: "UTC" })}</time>
                <span class="news-row__category">${textFor(item, currentLang, "category")}</span>
              </div>
              <h3>${textFor(item, currentLang, "title")}</h3>
              <p class="news-row__summary">${textFor(item, currentLang, "summary")}</p>
              <details class="news-topic">
                <summary>${textFor(item, currentLang, "details")}</summary>
                <p>${textFor(item, currentLang, "topic")}</p>
              </details>
            </div>
            <div class="news-row__actions">
              <a class="news-row__read" href="${item.slug}">${textFor(item, currentLang, "action")}</a>
            </div>
          </article>
        `
      )
      .join("");
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const nextCategory = tab.dataset.newsTab || "all";
      if (activeCategory === nextCategory) {
        return;
      }
      activeCategory = nextCategory;
      tabs.forEach((node) => node.classList.toggle("is-active", node === tab));
      renderList();
    });
  });

  renderList();
}

function publicationHref(item) {
  return [item.slug, item.link, item.pdf].find(url => url && url !== "#") || "/publications.html";
}

function buildSearchIndex(data, locale, currentLang, team) {
  const items = [];
  const pushEntry = (type, title, summary, href) => {
    if (!title) return;
    items.push({ type, title, summary: summary || "", href: href || "#" });
  };

  pushEntry("about", translate(locale, "about.hero.title"), translate(locale, "about.hero.summary"), "/about.html");
  pushEntry("about", locale.about.sections[3].title, locale.about.sections[3].text, "/about.html#contact");
  pushEntry("history", locale.history.nav.transfer, locale.history.cases.intro, "/history.html#history-transfer");
  const profile = locale.history.profile;
  const { founder, tech } = locale.history;
  pushEntry("history", founder.title, founder.summary, "/history.html#history-path");
  for (const stage of researchPath(founder)) {
    pushEntry("history", stage.title, `${stage.years} · ${stage.text}`, `/history.html#path-${stage.key}`);
  }
  pushEntry("history", tech.headline, `${tech.method} ${tech.duration} · ${tech.limit}`, "/history.html#history-tech");
  pushEntry("history", `${profile.name} · ${profile.role}`, profile.summary, "/history.html#history-founder");
  for (const { key, years } of transferCases) {
    const item = locale.history.cases[key];
    pushEntry("history", item.title, `${years} · ${item.text}`, `/history.html#transfer-${key}`);
  }
  pushEntry("team", locale.team.hero.title, locale.team.hero.summary, "/team.html");
  pushEntry("history", translate(locale, "history.hero.title"), translate(locale, "history.hero.summary"), "/history.html");
  pushEntry("hedge", translate(locale, "hedge.hero.title"), translate(locale, "hedge.hero.summary"), "/hedge.html");
  pushEntry("horizon", translate(locale, "horizon.hero.title"), translate(locale, "horizon.hero.summary"), "/horizon.html");
  pushEntry("track", translate(locale, "tracks.hero.title"), translate(locale, "tracks.hero.summary"), "/tracks.html");
  pushEntry("experiment", translate(locale, "experiments.hero.title"), translate(locale, "experiments.hero.summary"), "/experiments.html");
  pushEntry("note", translate(locale, "notes.hero.title"), translate(locale, "notes.hero.summary"), "/notes.html");
  pushEntry("library", translate(locale, "library.hero.title"), translate(locale, "library.hero.summary"), "/library.html");
  pushEntry("talk", translate(locale, "talks.hero.title"), translate(locale, "talks.hero.summary"), "/talks.html");
  pushEntry("news", translate(locale, "news.hero.title"), translate(locale, "news.hero.summary"), "/news.html");
  pushEntry("publication", translate(locale, "publications.hero.title"), translate(locale, "publications.hero.summary"), "/publications.html");

  for (const goal of HOME_SDG_ITEMS) {
    const { question, metric } = locale.sdg.questions[Number(goal.id)];
    pushEntry("sdg", `SDG ${goal.id} · ${goal[currentLang]}`, `${question} ${metric}`, goal.href);
  }
  for (const page of ["hedge", "horizon"]) {
    for (const brief of locale[page].sections) {
      pushEntry(page, brief.title, brief.text, `/${page}.html#${brief.anchor}`);
    }
  }

  for (const model of team.models) {
    pushEntry("team", `${model.label} · ${model.subtitle}`, model.summaryBody, `/team.html#team-tab-${model.key}`);
    for (const post of model.posts) {
      pushEntry("team", `${model.label} · ${post.role}`, post.duties.join(" · "), `/team.html#${post.id}`);
    }
  }

  (data.tracks || []).forEach((item) => {
    pushEntry("track", textFor(item, currentLang, "title"), textFor(item, currentLang, "summary"), `/tracks.html#${item.id}`);
  });
  (data.experiments || []).forEach((item) => {
    pushEntry("experiment", textFor(item, currentLang, "title"), textFor(item, currentLang, "excerpt"), `/experiments.html#${item.id}`);
  });
  (data.notes || []).forEach((item) => {
    pushEntry("note", textFor(item, currentLang, "title"), textFor(item, currentLang, "excerpt"), `/notes.html#${item.id}`);
  });
  (data.resources || []).forEach((item) => {
    pushEntry("library", textFor(item, currentLang, "title"), textFor(item, currentLang, "description"), `/library.html#${item.id}`);
  });
  (data.talks || []).forEach((item) => {
    pushEntry("talk", textFor(item, currentLang, "title"), textFor(item, currentLang, "location"), `/talks.html#${item.id}`);
  });
  (data.news || []).forEach((item) => {
    pushEntry("news", textFor(item, currentLang, "title"), textFor(item, currentLang, "summary"), `/news.html#${item.id}`);
  });
  (data.publications || []).forEach((item) => {
    const title = textFor(item, currentLang, "title");
    const href = item.collection ? publicationHref(item) : `/publications.html?q=${encodeURIComponent(title)}`;
    const citation = ["authors", "venue", "displayDate"].map(key => textFor(item, currentLang, key)).filter(Boolean);
    pushEntry("publication", title, citation.join(" · "), href);
  });
  return items;
}

function renderSearchPage(data, locale, currentLang, team) {
  const target = document.querySelector('[data-render="search-page"]');
  if (!target) return;

  const labels = translate(locale, "search", {});
  const typeLabels = { ...labels.types, sdg: "SDG" };
  const index = buildSearchIndex(data, locale, currentLang, team);
  const types = [...new Set(index.map((item) => item.type))];
  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get("q") || "";

  target.innerHTML = `
    <div class="search-shell">
      <div class="search-head">
        <label class="publications-search search-shell__input">
          <span class="sr-only">${labels.searchLabel ?? "Search"}</span>
          <span class="publications-search__icon" aria-hidden="true">${searchIconMarkup()}</span>
          <input type="search" placeholder="${labels.searchPlaceholder ?? "Search"}" data-site-search />
        </label>
        <div class="news-tabs" data-search-tabs>
          <button class="news-tab is-active" type="button" data-search-type="all">${labels.allTab ?? "All"}</button>
          ${types
            .map(
              (type) => `
                <button class="news-tab" type="button" data-search-type="${type}">${typeLabels[type] ?? type}</button>
              `
            )
            .join("")}
        </div>
        <div class="search-status">
          <p class="news-count" aria-live="polite" data-search-count></p>
          <button type="button" data-clear-search>${labels.clear}</button>
        </div>
      </div>
      <div class="search-list" data-search-list></div>
    </div>
  `;

  const input = target.querySelector("[data-site-search]");
  const count = target.querySelector("[data-search-count]");
  const list = target.querySelector("[data-search-list]");
  const tabs = Array.from(target.querySelectorAll("[data-search-type]"));
  input.value = initialQuery;
  const reset = target.querySelector("[data-clear-search]");
  let activeType = types.includes(params.get("type")) ? params.get("type") : "all";

  const updateQueryString = (value) => {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    if (activeType === "all") url.searchParams.delete("type");
    else url.searchParams.set("type", activeType);
    window.history.replaceState({}, "", url);
  };

  const renderList = () => {
    const query = String(input?.value || "").trim();
    const keyword = query.toLowerCase().replace(/^sdg\s*0?([1-9]|1[0-7])$/, (_, n) => "sdg " + n.padStart(2, "0"));
    updateQueryString(query);
    reset.hidden = !query && activeType === "all";
    tabs.forEach(tab => {
      const selected = tab.dataset.searchType === activeType;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-pressed", String(selected));
    });
    let filtered = index.filter((item) => {
      const haystack = `${item.title} ${item.summary} ${typeLabels[item.type] || item.type}`.toLowerCase();
      if (activeType !== "all" && item.type !== activeType) return false;
      if (keyword && !haystack.includes(keyword)) return false;
      return true;
    });

    if (count) count.textContent = `${filtered.length} ${labels.resultsLabel ?? "results"}`;
    if (!list) return;
    if (!filtered.length) {
      list.innerHTML = `<p class="news-empty">${labels.empty ?? "No matching results yet."}</p>`;
      return;
    }
    list.innerHTML = filtered
      .map(
        (item) => `
          <article class="search-row">
            <div class="search-row__meta">
              <span class="chip">${typeLabels[item.type] ?? item.type}</span>
            </div>
            <h3><a href="${item.href}">${item.title}</a></h3>
            <p>${item.summary}</p>
          </article>
        `
      )
      .join("");
  };

  input?.addEventListener("input", renderList);
  reset.addEventListener("click", () => {
    input.value = "";
    activeType = "all";
    renderList();
    input.focus();
  });
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeType = tab.dataset.searchType || "all";
      renderList();
    });
  });

  renderList();
}

function initReveal() {
  const nodes = Array.from(document.querySelectorAll(".reveal"));
  if (!nodes.length) return;

  const shouldRevealNow = (node) => {
    const rect = node.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.96 && rect.bottom > 0;
  };

  nodes.forEach((node) => {
    if (shouldRevealNow(node)) node.classList.add("is-visible");
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-visible");
      });
    },
    { threshold: 0.12 }
  );
  nodes.forEach((node) => observer.observe(node));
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
  search: ["tracks", "experiments", "notes", "resources", "talks", "news", "publications"]
};

function getCurrentPageKey() {
  return document.body.dataset.page || "";
}

function resolveDataDependencies(pageKey) {
  if (pageKey === "all") return null;
  return PAGE_DATA_DEPENDENCIES[pageKey] || [];
}

async function main() {
  const urlLang = new URLSearchParams(window.location.search).get("lang");
  const currentLang = setLanguage(urlLang || resolveInitialLanguage());
  const pageKey = getCurrentPageKey();
  if (pageKey === "dashboard" && !readPreview()) {
    location.replace("/access.html");
    return;
  }
  const dataDependencies = resolveDataDependencies(pageKey);
  const dataPromise = dataDependencies === null ? loadAllData() : loadDataKeys(dataDependencies);
  const showTeam = pageKey === "team" || pageKey === "all";
  const teamData = showTeam || pageKey === "search"
    ? import("./pages/team-models.js").then(module => module.loadTeamModels(currentLang))
    : null;
  const [locale, data, team, teamPage, preview, home] = await Promise.all([
    loadLocale(currentLang), dataPromise, teamData, showTeam ? import("./pages/team.js") : null,
    ["access", "dashboard", "all"].includes(pageKey) ? import("./pages/dashboard.js?v=preview-13") : null,
    ["home", "all"].includes(pageKey) ? import("./pages/home.js?v=research-15") : null
  ]);

  runRenderStep("site-frame", () =>
    renderSiteFrame({
      locale,
      currentLang,
      data,
      renderHeader,
      renderFooter,
      initFooterScene,
      applyLocaleToDom
    })
  );

  const renderers = {
    home: () => home.renderHomePage({
      locale,
      currentLang,
      data,
      goals: HOME_SDG_ITEMS,
      renderFocus,
      renderHomeSpotlight,
      renderPathway,
      renderCollaboration,
      initDeferredHomeCollaboration,
      renderHomeNews
    }),
    sdg: () => renderSdgPost(locale, currentLang),
    about: () => renderAbout(locale),
    team: () => teamPage.renderTeam(locale.team, team, teamOrgIcon),
    tracks: () => renderTracksPage(data, locale, currentLang),
    experiments: () => renderEditorialList('[data-render="experiments-page"]', data.experiments, currentLang),
    notes: () => renderEditorialList('[data-render="notes-page"]', data.notes, currentLang, data.notes.length),
    library: () => renderEditorialList('[data-render="library-page"]', data.resources, currentLang),
    news: () => renderNewsPage(data, locale, currentLang),
    publications: () => renderPublicationsPage(data, locale, currentLang),
    search: () => renderSearchPage(data, locale, currentLang, team),
    talks: () => renderEditorialList('[data-render="talks-page"]', data.talks, currentLang),
    access: () => preview.renderAccess(locale),
    dashboard: () => preview.renderDashboard(data, locale, currentLang),
    history: () => renderHeritage(locale, data, currentLang),
    hedge: () => renderHedge(locale),
    horizon: () => renderHorizon(locale),
  };
  if (pageKey === "all") {
    Object.entries(renderers).forEach(([key, render]) => runRenderStep(key, render));
  } else if (Object.hasOwn(renderers, pageKey)) {
    runRenderStep(pageKey, renderers[pageKey]);
  }
  runRenderStep("reveal", () => initReveal());
  const anchor = document.getElementById(location.hash.slice(1));
  if (anchor) {
    const topic = anchor.querySelector(".news-topic");
    if (topic) topic.open = true;
    anchor.scrollIntoView({ behavior: "instant" });
  }
}

main().catch((error) => {
  console.error("3H Lab bootstrap error:", error);
});
