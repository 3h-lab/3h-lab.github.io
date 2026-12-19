import { bindNavigation } from "./core/navigation.js";
import { applyLocaleToDom, getSupportedLanguages, loadLocale, resolveInitialLanguage, setLanguage, translate } from "/assets/js/i18n.js";
import { readPreview } from "/assets/js/auth.js?v=preview-13";
import { getJson, loadAllData, loadDataKeys } from "/assets/js/core/data.js?v=goals-18";
import { renderSiteFrame } from "/assets/js/core/framework.js?v=footer-19";
import { renderHistoryRecords } from "/assets/js/pages/history-records.js?v=goals-18";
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
          ${item.date ? `<time datetime="${item.date}">${item.group ? new Date(item.date).toLocaleDateString(currentLang, { dateStyle: "medium", timeZone: "UTC" }) : item.date}</time>` : ""}
        </header>
        <div>
          <h2>${field("title")}</h2>
          <p>${field("excerpt") || field("location") || field("description") || field("summary")}</p>
          ${item.body ? `<p>${field("body")}</p>` : ""}
          <div class="reading-links">
            ${item.reference ? `<a class="reading-source" href="${item.reference}">${field("referenceLabel")}</a>` : ""}
            <a class="research-link" href="${item.href}">${field("action") || field("type")}</a>
          </div>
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
    const flag = item.source && buildRegionFlag(item.source);
    return `
      <article class="home-news-item${featured ? " home-news-item--featured" : ""}">
        <div class="home-news-item__badge">
          <div class="home-news-item__badge-date">
            <span>${badge.day}</span>
            <span>${badge.month}</span>
            <span>${badge.year}</span>
          </div>
          ${flag ? `<div class="home-news-item__badge-flag">
            <img class="home-news-item__flag${flag.shape === "square" ? " is-square" : ""}" src="${flag.src}" alt="${flag.alt}" loading="lazy" decoding="async">
          </div>` : ""}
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
  search: ["tracks", "experiments", "notes", "resources", "talks", "news", "publications", "heritageLibrary"]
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
  const showGoal = pageKey === "sdg" || pageKey === "all";
  const [locale, data, team, teamPage, preview, home, publications, catalog, sdg, context, search] = await Promise.all([
    loadLocale(currentLang), dataPromise, teamData, showTeam ? import("./pages/team.js") : null,
    ["access", "dashboard", "all"].includes(pageKey) ? import("./pages/dashboard.js?v=preview-13") : null,
    ["home", "all"].includes(pageKey) ? import("./pages/home.js?v=research-15") : null,
    ["publications", "all"].includes(pageKey) ? import("./pages/publications.js?v=footer-19") : null,
    showGoal || ["home", "search"].includes(pageKey) ? import("./pages/goals.js") : null,
    showGoal ? import("./pages/sdg.js") : null,
    showGoal ? getJson(`/locales/sdg/${currentLang}.json?v=goals-18`).catch(() => null) : null,
    ["search", "all"].includes(pageKey) ? import("./pages/search.js") : null
  ]);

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
      goals: catalog.goals,
      renderFocus,
      renderHomeSpotlight,
      renderPathway,
      renderCollaboration,
      initDeferredHomeCollaboration,
      renderHomeNews
    }),
    sdg: () => sdg.renderSdgPost(locale, currentLang, catalog.goals, context),
    about: () => renderAbout(locale),
    team: () => teamPage.renderTeam(locale.team, team, teamOrgIcon),
    tracks: () => renderTracksPage(data, locale, currentLang),
    experiments: () => renderEditorialList('[data-render="experiments-page"]', data.experiments, currentLang),
    notes: () => renderEditorialList('[data-render="notes-page"]', data.notes, currentLang, data.notes.length),
    library: () => renderEditorialList('[data-render="library-page"]', data.resources, currentLang),
    news: () => renderNewsPage(data, locale, currentLang),
    publications: () => publications.renderPublicationsPage(data.publications, locale.publications, currentLang, searchIconMarkup()),
    search: () => search.renderSearchPage(data, locale, currentLang, team, catalog.goals, transferCases, textFor, searchIconMarkup()),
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
    anchor.scrollIntoView({ behavior: "instant" });
  }
}

main().catch((error) => {
  console.error("3H Lab bootstrap error:", error);
});
