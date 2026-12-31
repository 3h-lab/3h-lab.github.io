import { translate } from "../i18n.js";
import { textFor } from "./reading.js";
import { researchPath } from "./research-path.js?v=media-25";

const cases = [
  { image: "tomcat-2019.webp", href: "/dev/history.html#history-tech" },
  { image: "pefc-water.jpg", href: "/dev/publications.html?collection=fuel-cell-water" },
  { image: "yuqiao-model.jpg", href: "/dev/history.html#transfer-water" }
];

function renderCases(copy) {
  const root = document.querySelector('[data-render="hero-carousel"]');
  if (!root) return;
  const previous = root.querySelector("[data-hero-prev]");
  const next = root.querySelector("[data-hero-next]");
  const picture = root.querySelector("img");
  const firstSources = picture.srcset;
  const caption = root.querySelector("figcaption");
  let index = 0;
  function show(position) {
    index = (position + cases.length) % cases.length;
    const item = copy.slides[index];
    const src = "/dev/assets/img/" + cases[index].image;
    if (picture.getAttribute("src") !== src) {
      if (index === 0) picture.srcset = firstSources;
      picture.src = src;
      if (index !== 0) picture.removeAttribute("srcset");
    }
    picture.alt = item.alt;
    const linkImage = picture.closest("[data-figure]");
    linkImage.href = picture.src;
    linkImage.dataset.figure = ["setup", "imaging", "water"][index];
    caption.querySelector("span").textContent = item.source;
    caption.querySelector("h2").textContent = item.title;
    caption.querySelector("p").textContent = item.question;
    const link = caption.querySelector("a");
    link.href = cases[index].href;
    link.textContent = item.action;
    root.querySelector("[data-case-number]").textContent = `0${index + 1} / 0${cases.length}`;
  }
  previous.setAttribute("aria-label", copy.previous);
  next.setAttribute("aria-label", copy.next);
  previous.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  show(0);
}

function renderGoalIndex(goals, locale, lang) {
  const root = document.querySelector('[data-render="goal-index"]');
  if (!root) return;
  const ui = locale.sdg;
  const rows = goals.map(goal => {
    const { question, metric, method } = ui.questions[Number(goal.id)];
    return `
      <details name="home-goal">
        <summary><span>${goal.id}</span>${goal[lang]}</summary>
        <div>
          <h3>${question}</h3>
          <p><strong>${ui.measure}</strong> · ${metric}</p>
          <p><strong>${ui.limits}</strong> · ${method}</p>
          <a class="research-link" href="${goal.href}">SDG ${goal.id} · ${goal[lang]}</a>
        </div>
      </details>`;
  });
  const middle = Math.ceil(rows.length / 2);
  root.innerHTML = [rows.slice(0, middle), rows.slice(middle)]
    .map(column => `<div>${column.join("")}</div>`).join("");
}

export function renderHomePage({
  locale,
  currentLang,
  data,
  goals
}) {
  renderCases(locale.home.hero);
  renderGoalIndex(goals, locale, currentLang);
  renderFocus(locale);
  renderHomeSpotlight(locale);
  renderPathway(locale);
  renderCollaboration(locale);
  initDeferredHomeCollaboration(locale.home.collaboration);
  renderHomeNews('[data-render="latest-home-news"]', data.news, currentLang, 3);
}

const DEFAULT_ORG_LOGOS = [
  { "src": "/dev/assets/img/org_logo/bjtu.webp", "alt": "BJTU", "shape": "square" },
  { "src": "/dev/assets/img/org_logo/cas.webp", "alt": "CAS", "shape": "square" },
  { "src": "/dev/assets/img/org_logo/cjbs.webp", "alt": "CJBS", "shape": "wide" },
  { "src": "/dev/assets/img/org_logo/desy.webp", "alt": "DESY", "shape": "square" },
  { "src": "/dev/assets/img/org_logo/elettra.webp", "alt": "Elettra", "shape": "wide" },
  { "src": "/dev/assets/img/org_logo/em.webp", "alt": "EM Scholarship", "shape": "wide" },
  { "src": "/dev/assets/img/org_logo/enpc.webp", "alt": "ENPC", "shape": "portrait" },
  { "src": "/dev/assets/img/org_logo/eth.webp", "alt": "ETH Zurich", "shape": "ultra-wide" },
  { "src": "/dev/assets/img/org_logo/freudenberg.webp", "alt": "Freudenberg", "shape": "wide" },
  { "src": "/dev/assets/img/org_logo/inf.webp", "alt": "Infineon", "shape": "wide" },
  { "src": "/dev/assets/img/org_logo/lmu.webp", "alt": "LMU", "shape": "wide" },
  { "src": "/dev/assets/img/org_logo/montpellier.webp", "alt": "Montpellier", "shape": "square" },
  { "src": "/dev/assets/img/org_logo/oies.webp", "alt": "OIES", "shape": "wide" },
  { "src": "/dev/assets/img/org_logo/psi.webp", "alt": "PSI", "shape": "wide" },
  { "src": "/dev/assets/img/org_logo/salzburg.webp", "alt": "Salzburg Global", "shape": "ultra-wide" },
  { "src": "/dev/assets/img/org_logo/sgs.webp", "alt": "St. Gallen Symposium", "shape": "ultra-wide" },
  { "src": "/dev/assets/img/org_logo/sls.webp", "alt": "Swiss Light Source", "shape": "ultra-wide" },
  { "src": "/dev/assets/img/org_logo/toyota.webp", "alt": "Toyota", "shape": "square" },
  { "src": "/dev/assets/img/org_logo/tum.webp", "alt": "TUM", "shape": "portrait" },
  { "src": "/dev/assets/img/org_logo/unece.webp", "alt": "UNECE", "shape": "square" },
  { "src": "/dev/assets/img/org_logo/unfccc.webp", "alt": "UNFCCC", "shape": "square" },
    { "src": "/dev/assets/img/org_logo/cdi.webp", "alt": "CDI", "shape": "square" },
  { "src": "/dev/assets/img/org_logo/ur1.webp", "alt": "University of Rennes 1", "shape": "wide" },
  { "src": "/dev/assets/img/org_logo/heraeus.webp", "alt": "Heraeus Precious Metals", "shape": "wide" },
    { "src": "/dev/assets/img/org_logo/quantic.webp", "alt": "Quantic School of Business", "shape": "wide" },
        { "src": "/dev/assets/img/org_logo/snsf.webp", "alt": "SNSF", "shape": "wide" },
  { "src": "/dev/assets/img/org_logo/xfel.webp", "alt": "European XFEL", "shape": "square" }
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
    src: `/dev/assets/img/flag/${code}.svg`,
    alt: source,
    shape: source === "CH" ? "square" : "rect"
  };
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
            <button type="button" class="spotlight-card spotlight-card--${item.key || `theme-${index + 1}`}${index === 0 ? " is-active" : ""}" data-spotlight-key="${item.key || `theme-${index + 1}`}" aria-pressed="${index === 0 ? "true" : "false"}">
              <span class="spotlight-card__media" aria-hidden="true" data-image="${media.src}" style="--spotlight-position:${media.position};"></span>
              <span class="spotlight-card__overlay"></span>
              <span class="spotlight-card__content">
                <span>${item.title}</span>
              </span>
              <span class="spotlight-card__icon spotlight-card__icon--${item.key || `theme-${index + 1}`}" aria-hidden="true">
                ${renderSpotlightIconSvg(item.key)}
              </span>
            </button>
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
  });
}

function renderFocus(locale) {
  const target = document.querySelector('[data-render="focus-pillars"]');
  if (!target) return;
  const items = translate(locale, "home.focus.items", []);
  target.innerHTML = items
    .map(
      (item, index) => `
        <a class="focus-element" href="/dev/${item.route}.html">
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
    renewable: { src: "/dev/assets/img/key_area/renewable-640.webp", position: "center 54%" },
    critical: { src: "/dev/assets/img/key_area/minerals-640.webp", position: "center 46%" },
    circular: { src: "/dev/assets/img/key_area/circular-640.webp", position: "center 48%" },
    embodied: { src: "/dev/assets/img/key_area/embodied-640.webp", position: "center 40%" },
    genai: { src: "/dev/assets/img/key_area/genai-640.webp", position: "center 42%" },
    lowalt: { src: "/dev/assets/img/key_area/evtol-640.webp", position: "center 36%" }
  };
  return config[key] ?? config.genai;
}

function renderPathway(locale) {
  const target = document.querySelector('[data-render="pathway"]');
  if (!target) return;
  target.innerHTML = researchPath(locale.history.founder).map(({ key, years, title }) => `
    <li><a href="/dev/history.html#path-${key}">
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
  const cityListRoot = document.querySelector("[data-cobe-city-list]");
  if (!canvas) return;

  const { cities, longArcs } = await import("./network.js");
  let createGlobe;
  let phi = 0;
  let globe = null;
  let animationFrame = null;
  let resizeObserver = null;
  const theta = 0.22;
  let tick = 0;
  let activeLegendGroup = null;
  const legendGroups = [
    { key: "study", label: labels.study, color: [1, 0.76, 0.48] },
    { key: "work", label: labels.work, color: [0.86, 0.72, 1] },
    { key: "travel", label: labels.travel, color: [0.62, 0.84, 1] },
    { key: "collab", label: labels.collab, color: [0.66, 0.92, 0.7] }
  ];
  const setLegendState = () => {
    if (!cityListRoot) return;
    cityListRoot.querySelectorAll("[data-legend-group]").forEach((node) => {
      const isActive = node.dataset.legendGroup === activeLegendGroup;
      const isInactive = activeLegendGroup && !isActive;
      node.classList.toggle("is-active", isActive);
      node.classList.toggle("is-inactive", Boolean(isInactive));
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
    tick += 0.018;
    globe.update({
      phi,
      arcWidth: 0.24 + Math.sin(tick) * 0.04,
      arcHeight: 0.12 + Math.cos(tick * 0.9) * 0.02
    });
    animationFrame = window.requestAnimationFrame(animate);
  };

  const buildGlobe = () => {
    const dimension = size();
    if (!dimension) return;
    const activeGroupConfig = legendGroups.find((group) => group.key === activeLegendGroup);
    const visibleCities = activeLegendGroup ? cities.filter((city) => city.group === activeLegendGroup) : cities;
    const activeArcs = activeLegendGroup ? longArcs.filter((arc) => arc.groups.includes(activeLegendGroup)) : longArcs;
    const defaultArcColor = [0.92, 0.62, 0.9];
    const activeArcColor = activeGroupConfig ? [...activeGroupConfig.color] : defaultArcColor;
    const options = {
      devicePixelRatio: 1,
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
          size: city.size,
          color
        };
      }),
      arcs: activeArcs,
      arcColor: activeArcColor,
      arcWidth: 0.24,
      arcHeight: 0.28,
      markerElevation: 0.015
    };
    if (globe) globe.update(options);
    else if (createGlobe) globe = createGlobe(canvas, options);
  };

  renderLegend();
  try {
    ({ default: createGlobe } = await import("../vendor/cobe.js"));
    buildGlobe();
    if (!globe) throw new Error("WebGL");
    animate();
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
    // 无图形加速时仍可筛选各组地点与连线数量。
    createGlobe = null;
    const fallback = document.querySelector("[data-city-names]");
    canvas.closest(".globe-stage").hidden = true;
    const describe = () => {
      fallback.hidden = false;
      fallback.textContent = legendGroups.filter(g => !activeLegendGroup || g.key === activeLegendGroup)
        .map(g => g.label + " · " + cities.filter(c => c.group === g.key).length + " / " +
          longArcs.filter(a => a.groups.includes(g.key)).length).join("　");
    };
    cityListRoot.addEventListener("click", describe);
    describe();
  }
}

function initDeferredHomeCollaboration(labels) {
  const section = document.querySelector(".collaboration-layout");
  if (!section) return;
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
          <h3><a href="/dev/news.html#${item.id}">${textFor(item, currentLang, "title")}</a></h3>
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
