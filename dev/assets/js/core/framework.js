export function footerMarkup(locale, brand, preview, year) {
  const { nav, footer } = locale;
  const { title, summary, axes } = footer.cta;
  const years = year > 2025 ? `2025–${year}` : "2025";
  return `
    <div class="footer-portal">
      <div class="container footer-portal__inner">
        <div class="footer-portal__content">
          <h2>${title}</h2>
          <p>${summary}</p>
          <div class="footer-portal__actions">
            ${["tracks", "library", "publications"].map(page => `
              <a href="/dev/${page}.html">${nav[page]} <span aria-hidden="true">→</span></a>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
    <div class="container footer-dock">
      <a class="footer-dock__brand" href="/dev/index.html" aria-label="अ 3H Lab अनंत · ${nav.home}">${brand}</a>
      <nav class="footer-dock__nav" aria-label="${footer.label}">
        ${["history", "hedge", "horizon"].map((key, index) => `
          <a href="/dev/${key}.html"><span>${key.toUpperCase()}</span><small>${axes[index]}</small></a>
        `).join("")}
        <a href="/dev/about.html">${nav.about}</a>
        <a href="/dev/about.html#contact">${footer.contact}</a>
        <a data-preview-link href="${preview}">${nav.access}</a>
      </nav>
      <small class="footer-dock__meta">© ${years} 3H Lab</small>
    </div>`;
}

export function renderSiteFrame({
  locale,
  currentLang,
  data,
  renderHeader,
  brand,
  preview,
  applyLocaleToDom
}) {
  renderHeader(locale, currentLang, data);
  const footer = document.querySelector("[data-site-footer]");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = footerMarkup(locale, brand, preview, new Date().getFullYear());
  }
  applyLocaleToDom(locale);
}
